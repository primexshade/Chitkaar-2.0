import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type EventPayload = {
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  location?: string;
  start_at?: string | null;
  time_known?: boolean;
  end_at?: string | null;
  registration_status?: "open" | "closed";
  publication_status?:
    | "draft"
    | "review"
    | "approved"
    | "published"
    | "archived";
  capacity?: number | null;
  flyer_path?: string | null;
};

const PUBLICATION_STATUSES = [
  "draft",
  "review",
  "approved",
  "published",
  "archived",
] as const;

async function getAdminContext() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabase,
      user: null,
      response: NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 },
      ),
    };
  }

  const { data: adminUser, error: adminUserError } =
    await supabase
      .from("admin_users")
      .select("id, status")
      .eq("id", user.id)
      .single();

  if (
    adminUserError ||
    !adminUser ||
    adminUser.status !== "active"
  ) {
    return {
      supabase,
      user: null,
      response: NextResponse.json(
        { error: "Admin access required." },
        { status: 403 },
      ),
    };
  }

  const {
    data: hasPermission,
    error: permissionError,
  } = await supabase.rpc("has_permission", {
    required_permission: "manage_events",
  });

  if (permissionError) {
    console.error(
      "[EVENT PERMISSION ERROR]",
      permissionError,
    );

    return {
      supabase,
      user: null,
      response: NextResponse.json(
        {
          error: "Unable to verify event permissions.",
        },
        { status: 500 },
      ),
    };
  }

  if (!hasPermission) {
    return {
      supabase,
      user: null,
      response: NextResponse.json(
        {
          error:
            "You do not have permission to manage events.",
        },
        { status: 403 },
      ),
    };
  }

  return {
    supabase,
    user,
    response: null,
  };
}

function validateCapacity(capacity: number | null) {
  if (capacity === null) {
    return null;
  }

  if (
    typeof capacity !== "number" ||
    !Number.isInteger(capacity) ||
    capacity < 0
  ) {
    return "Capacity must be a non-negative whole number.";
  }

  return null;
}

function validateDates(
  startAt?: string | null,
  endAt?: string | null,
) {
  if (!startAt) return endAt ? { error: "An end time requires a start date." } : { startDate: null, endDate: null };

  const startDate = new Date(startAt);

  if (Number.isNaN(startDate.getTime())) {
    return {
      error: "Invalid event start date/time.",
    };
  }

  if (!endAt) {
    return {
      startDate,
      endDate: null,
    };
  }

  const endDate = new Date(endAt);

  if (Number.isNaN(endDate.getTime())) {
    return {
      error: "Invalid event end date/time.",
    };
  }

  if (endDate < startDate) {
    return {
      error:
        "Event end time must be after the start time.",
    };
  }

  return {
    startDate,
    endDate,
  };
}

function validateFlyerPath(
  eventId: string,
  flyerPath: string | null | undefined,
) {
  if (
    flyerPath === undefined ||
    flyerPath === null
  ) {
    return null;
  }

  const expectedPrefix = `event-flyers/${eventId}/`;

  if (!flyerPath.startsWith(expectedPrefix)) {
    return "Invalid flyer path.";
  }

  return null;
}

export async function GET(
  _request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  },
) {
  const context = await getAdminContext();

  if (context.response) {
    return context.response;
  }

  const { id } = await params;

  const { data, error } = await context.supabase
    .from("events")
    .select(
      `
        id,
        title,
        slug,
        description,
        content,
        location,
        start_at,
        end_at,
        registration_status,
        publication_status,
        capacity,
        flyer_path,
        published_at,
        closed_at,
        created_at,
        updated_at
      `,
    )
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return NextResponse.json(
        { error: "Event not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({ event: data });
}

export async function PATCH(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  },
) {
  const context = await getAdminContext();

  if (context.response) {
    return context.response;
  }

  const { id } = await params;

  const body = (await request.json()) as EventPayload;

  if (Object.keys(body).length === 1 && "flyer_path" in body) {
    if (typeof body.flyer_path !== "string" && body.flyer_path !== null) {
      return NextResponse.json({ error: "Invalid flyer path." }, { status: 400 });
    }
    const flyerError = validateFlyerPath(id, body.flyer_path);
    if (flyerError) return NextResponse.json({ error: flyerError }, { status: 400 });
    const { data, error } = await context.supabase.from("events").update({ flyer_path: body.flyer_path, updated_by: context.user.id }).eq("id", id).select("id, slug").single();
    if (error) return NextResponse.json({ error: error.code === "PGRST116" ? "Event not found." : "Unable to update the event flyer." }, { status: error.code === "PGRST116" ? 404 : 500 });
    return NextResponse.json({ id: data.id, slug: data.slug });
  }

  const title = body.title?.trim();
  const slug = body.slug?.trim();
  const description =
    body.description?.trim() || null;
  const content = body.content ?? "";
  const location =
    body.location?.trim() || null;
  const startAt = body.start_at;
  const timeKnown = body.time_known ?? true;
  const endAt = body.end_at || null;
  const registrationStatus =
    body.registration_status;
  const publicationStatus =
    body.publication_status;
  const capacity = body.capacity ?? null;
  const flyerPath = body.flyer_path;

  if (!title || !slug || (timeKnown && !startAt) || typeof timeKnown !== "boolean") {
    return NextResponse.json(
      {
        error:
          "Title, slug, and start date/time are required.",
      },
      { status: 400 },
    );
  }

  if (
    registrationStatus &&
    !["open", "closed"].includes(
      registrationStatus,
    )
  ) {
    return NextResponse.json(
      { error: "Invalid registration status." },
      { status: 400 },
    );
  }
  if (!timeKnown && endAt) return NextResponse.json({ error: "An end time requires a known start time." }, { status: 400 });

  if (
    publicationStatus &&
    !PUBLICATION_STATUSES.includes(
      publicationStatus as (typeof PUBLICATION_STATUSES)[number],
    )
  ) {
    return NextResponse.json(
      { error: "Invalid publication status." },
      { status: 400 },
    );
  }

  const capacityError =
    validateCapacity(capacity);

  if (capacityError) {
    return NextResponse.json(
      { error: capacityError },
      { status: 400 },
    );
  }

  const dates = validateDates(
    startAt,
    endAt,
  );

  if ("error" in dates) {
    return NextResponse.json(
      { error: dates.error },
      { status: 400 },
    );
  }

  const flyerPathError =
    validateFlyerPath(id, flyerPath);

  if (flyerPathError) {
    return NextResponse.json(
      { error: flyerPathError },
      { status: 400 },
    );
  }

  const updateData: Record<
    string,
    unknown
  > = {
    title,
    slug,
    description,
    content,
    location,
    start_at:
      dates.startDate?.toISOString() ?? null,
    time_known: timeKnown,
    end_at:
      dates.endDate?.toISOString() ?? null,
    capacity,
    updated_by: context.user.id,
  };

  if (registrationStatus) {
    updateData.registration_status =
      registrationStatus;
  }

  if (publicationStatus) {
    updateData.publication_status =
      publicationStatus;

    if (publicationStatus === "published") {
      const { data: existing, error: existingError } = await context.supabase.from("events").select("published_at").eq("id", id).single();
      if (existingError) return NextResponse.json({ error: "Unable to load event." }, { status: existingError.code === "PGRST116" ? 404 : 500 });
      updateData.published_at = existing.published_at ?? new Date().toISOString();
    } else {
      updateData.published_at = null;
    }
  }

  if (flyerPath !== undefined) {
    updateData.flyer_path = flyerPath;
  }

  const { data, error } =
    await context.supabase
      .from("events")
      .update(updateData)
      .eq("id", id)
      .select("id, slug")
      .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        {
          error:
            "An event with this slug already exists.",
        },
        { status: 409 },
      );
    }

    if (error.code === "PGRST116") {
      return NextResponse.json(
        { error: "Event not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    id: data.id,
    slug: data.slug,
  });
}
