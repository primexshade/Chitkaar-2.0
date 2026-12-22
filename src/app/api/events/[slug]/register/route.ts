import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

const registrationSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name is too long."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(254, "Email address is too long."),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long.")
    .optional()
    .or(z.literal("")),
});

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

type EventRegistrationRpcResult = {
  id: string;
};

function getRpcErrorResponse(message: string) {
  switch (message) {
    case "ALREADY_REGISTERED":
      return NextResponse.json(
        {
          error:
            "This email address is already registered for this event.",
          code: message,
        },
        { status: 409 },
      );

    case "EVENT_FULL":
      return NextResponse.json(
        {
          error:
            "This event has reached its registration capacity.",
          code: message,
        },
        { status: 409 },
      );

    case "REGISTRATION_CLOSED":
      return NextResponse.json(
        {
          error: "Registration for this event is currently closed.",
          code: message,
        },
        { status: 409 },
      );

    case "EVENT_NOT_AVAILABLE":
    case "EVENT_NOT_FOUND":
      return NextResponse.json(
        {
          error: "This event is not available for registration.",
          code: "EVENT_NOT_AVAILABLE",
        },
        { status: 404 },
      );

    case "FULL_NAME_REQUIRED":
    case "EMAIL_REQUIRED":
      return NextResponse.json(
        {
          error: "Please provide all required registration details.",
          code: message,
        },
        { status: 400 },
      );

    default:
      return NextResponse.json(
        {
          error:
            "We could not complete your registration. Please try again.",
        },
        { status: 500 },
      );
  }
}

export async function POST(
  request: Request,
  { params }: RouteContext,
) {
  try {
    const { slug } = await params;

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          error:
            "Please submit valid registration details.",
        },
        { status: 400 },
      );
    }

    const parsed = registrationSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];

      return NextResponse.json(
        {
          error:
            firstError?.message ??
            "Please check your registration details.",
        },
        { status: 400 },
      );
    }

    const supabase = await createClient();

    /*
     * Only published events are resolved through the public client.
     * Draft/review/approved/archived events therefore never become
     * publicly registerable through this route.
     */
    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("id")
      .eq("slug", slug)
      .eq("publication_status", "published")
      .maybeSingle();

    if (eventError) {
      console.error("[PUBLIC EVENT REGISTRATION]", eventError);

      return NextResponse.json(
        {
          error:
            "We could not verify this event. Please try again.",
        },
        { status: 500 },
      );
    }

    if (!event) {
      return NextResponse.json(
        {
          error:
            "This event is not available for registration.",
          code: "EVENT_NOT_AVAILABLE",
        },
        { status: 404 },
      );
    }

    const { data: registrationResult, error: registrationError } =
      await supabase.rpc("register_for_event", {
        p_event_id: event.id,
        p_full_name: parsed.data.full_name,
        p_email: parsed.data.email,
        p_phone: parsed.data.phone || null,
        p_registration_data: {},
      });

    if (registrationError) {
      console.error(
        "[PUBLIC EVENT REGISTRATION RPC]",
        registrationError,
      );

      return getRpcErrorResponse(registrationError.message);
    }

    const registration =
      registrationResult as EventRegistrationRpcResult | null;

    if (!registration?.id) {
      console.error(
        "[PUBLIC EVENT REGISTRATION] RPC returned no registration ID",
      );

      return NextResponse.json(
        {
          error:
            "We could not complete your registration. Please try again.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        registration_id: registration.id,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[PUBLIC EVENT REGISTRATION]", error);

    return NextResponse.json(
      {
        error:
          "We could not complete your registration. Please try again.",
      },
      { status: 500 },
    );
  }
}
