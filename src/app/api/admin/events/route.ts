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

  const { data: adminUser, error: adminUserError } = await supabase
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
        { error: "Unable to verify event permissions." },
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

export async function GET() {
  const context = await getAdminContext();

  if (context.response) {
    return context.response;
  }

  const { data, error } = await context.supabase
    .from("events")
    .select(
      `
        id,
        title,
        slug,
        description,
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
    .order("start_at", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    events: data ?? [],
  });
}

export async function POST(request: Request) {
  const context = await getAdminContext();

  if (context.response) {
    return context.response;
  }

  const body = (await request.json()) as EventPayload;

  const title = body.title?.trim();
  const slug = body.slug?.trim();
  const description =
    body.description?.trim() || null;
  const content = body.content ?? "";
  const location = body.location?.trim() || null;
  const startAt = body.start_at;
  const timeKnown = body.time_known ?? true;
  const endAt = body.end_at || null;
  const registrationStatus =
    body.registration_status ?? "closed";
  const publicationStatus =
    body.publication_status ?? "draft";
  const capacity = body.capacity ?? null;
  const flyerPath = body.flyer_path ?? null;

  if (!title || !slug || (timeKnown && !startAt) || typeof timeKnown !== "boolean") {
    return NextResponse.json(
      {
        error:
          "Title, slug, and start date/time are required.",
      },
      { status: 400 },
    );
  }

  if (!["open", "closed"].includes(registrationStatus)) {
    return NextResponse.json(
      { error: "Invalid registration status." },
      { status: 400 },
    );
  }
  if (!timeKnown && endAt) return NextResponse.json({ error: "An end time requires a known start time." }, { status: 400 });

  if (
    !PUBLICATION_STATUSES.includes(
      publicationStatus as (typeof PUBLICATION_STATUSES)[number],
    )
  ) {
    return NextResponse.json(
      { error: "Invalid publication status." },
      { status: 400 },
    );
  }

  const capacityError = validateCapacity(capacity);

  if (capacityError) {
    return NextResponse.json(
      { error: capacityError },
      { status: 400 },
    );
  }

  const dates = validateDates(startAt, endAt);

  if ("error" in dates) {
    return NextResponse.json(
      { error: dates.error },
      { status: 400 },
    );
  }

  const { data, error } = await context.supabase
    .from("events")
    .insert({
      title,
      slug,
      description,
      content,
      location,
      start_at: dates.startDate?.toISOString() ?? null,
      time_known: timeKnown,
      end_at: dates.endDate?.toISOString() ?? null,
      registration_status: registrationStatus,
      publication_status: publicationStatus,
      capacity,
      flyer_path: flyerPath,
      created_by: context.user.id,
      updated_by: context.user.id,
      published_at:
        publicationStatus === "published"
          ? new Date().toISOString()
          : null,
    })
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

    return NextResponse.json(
      { error: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      id: data.id,
      slug: data.slug,
    },
    { status: 201 },
  );
}
