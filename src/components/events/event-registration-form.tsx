"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

type EventRegistrationFormProps = {
  slug: string;
  eventTitle: string;
};

type RegistrationState = {
  status: "idle" | "submitting" | "success" | "error";
  message: string | null;
  registrationId: string | null;
};

export function EventRegistrationForm({
  slug,
  eventTitle,
}: EventRegistrationFormProps) {
  const [state, setState] = useState<RegistrationState>({
    status: "idle",
    message: null,
    registrationId: null,
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;

    if (state.status === "submitting") {
      return;
    }

    const formData = new FormData(event.currentTarget);

    const fullName = String(formData.get("full_name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();

    setState({
      status: "submitting",
      message: null,
      registrationId: null,
    });

    try {
      const response = await fetch(
        `/api/events/${encodeURIComponent(slug)}/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: fullName,
            email,
            phone,
          }),
        },
      );

      const result = (await response.json()) as {
        success?: boolean;
        registration_id?: string;
        error?: string;
      };

      if (!response.ok) {
        setState({
          status: "error",
          message:
            result.error ??
            "We could not complete your registration. Please try again.",
          registrationId: null,
        });

        return;
      }

      setState({
        status: "success",
        message: "Your registration has been confirmed.",
        registrationId: result.registration_id ?? null,
      });

      form.reset();
    } catch (error) {
      console.error("[EVENT REGISTRATION FORM]", error);

      setState({
        status: "error",
        message:
          "Something went wrong while submitting your registration. Please try again.",
        registrationId: null,
      });
    }
  }

  if (state.status === "success") {
    return (
      <div
        className="rounded-[1.5rem] border border-chitkaar-teal/30 bg-chitkaar-teal-soft p-6 sm:p-8"
        role="status"
        aria-live="polite"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-chitkaar-teal">
          <CheckCircle2 className="h-6 w-6 text-white" />
        </div>

        <h2 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
          Registration confirmed
        </h2>

        <p className="mt-3 leading-7 text-foreground-muted">
          You are registered for{" "}
          <span className="font-semibold text-foreground">{eventTitle}</span>.
        </p>

        {state.registrationId ? (
          <div className="mt-6 rounded-xl border border-border bg-background p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground-muted">
              Registration ID
            </p>
            <p className="mt-2 break-all font-mono text-sm text-foreground">
              {state.registrationId}
            </p>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() =>
            setState({
              status: "idle",
              message: null,
              registrationId: null,
            })
          }
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-border-strong px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
        >
          Register another person
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {state.status === "error" ? (
        <div
          className="rounded-xl border border-chitkaar-magenta/30 bg-chitkaar-magenta-soft p-4"
          role="alert"
        >
          <p className="text-sm font-medium text-foreground">{state.message}</p>
        </div>
      ) : null}

      <div>
        <label
          htmlFor="full_name"
          className="text-sm font-semibold text-foreground"
        >
          Full name
          <span className="ml-1 text-chitkaar-magenta">*</span>
        </label>

        <input
          id="full_name"
          name="full_name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          disabled={state.status === "submitting"}
          className="mt-2 min-h-12 w-full rounded-xl border border-border-strong bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground-muted focus:border-chitkaar-teal disabled:cursor-not-allowed disabled:opacity-60"
          placeholder="Enter your full name"
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="text-sm font-semibold text-foreground"
        >
          Email address
          <span className="ml-1 text-chitkaar-magenta">*</span>
        </label>

        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          disabled={state.status === "submitting"}
          className="mt-2 min-h-12 w-full rounded-xl border border-border-strong bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground-muted focus:border-chitkaar-teal disabled:cursor-not-allowed disabled:opacity-60"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label
          htmlFor="phone"
          className="text-sm font-semibold text-foreground"
        >
          Phone number
          <span className="ml-2 text-xs font-normal text-foreground-muted">
            Optional
          </span>
        </label>

        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={30}
          disabled={state.status === "submitting"}
          className="mt-2 min-h-12 w-full rounded-xl border border-border-strong bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-foreground-muted focus:border-chitkaar-teal disabled:cursor-not-allowed disabled:opacity-60"
          placeholder="Enter your phone number"
        />
      </div>

      <button
        type="submit"
        disabled={state.status === "submitting"}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-chitkaar-magenta px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-chitkaar-magenta-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {state.status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Registering...
          </>
        ) : (
          "Complete registration"
        )}
      </button>

      <p className="text-xs leading-5 text-foreground-muted">
        By registering, you are submitting your details to Chitkaar for this
        event.
      </p>
    </form>
  );
}
