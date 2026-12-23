"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  QrCode,
  Save,
  Trash2,
  Upload,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type PublicationStatus =
  | "draft"
  | "review"
  | "approved"
  | "published"
  | "archived";

type RegistrationStatus = "open" | "closed";

type EventFormData = {
  id?: string;
  title: string;
  slug: string;
  description: string | null;
  content: string;
  location: string | null;
  start_at: string | null;
  time_known: boolean;
  end_at: string | null;
  registration_status: RegistrationStatus;
  publication_status: PublicationStatus;
  capacity: number | null;
  flyer_path?: string | null;
};

type EventFormProps = {
  mode: "create" | "edit";
  event?: EventFormData;
};

const PUBLICATION_STATUSES: {
  value: PublicationStatus;
  label: string;
  description: string;
}[] = [
  {
    value: "draft",
    label: "Draft",
    description: "Work in progress. Not visible publicly.",
  },
  {
    value: "review",
    label: "Review",
    description: "Ready for internal review.",
  },
  {
    value: "approved",
    label: "Approved",
    description: "Approved for publication.",
  },
  {
    value: "published",
    label: "Published",
    description: "Visible on the public website.",
  },
  {
    value: "archived",
    label: "Archived",
    description: "Retained for records but no longer active.",
  },
];

const MAX_FLYER_SIZE = 10 * 1024 * 1024;

function toDateTimeLocal(value?: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60 * 1000,
  );

  return local.toISOString().slice(0, 16);
}

function getFileExtension(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension && /^[a-z0-9]+$/.test(extension)) {
    return extension;
  }

  if (file.type === "image/png") {
    return "png";
  }

  if (file.type === "image/webp") {
    return "webp";
  }

  return "jpg";
}

function getStoragePath(eventId: string, file: File) {
  const extension = getFileExtension(file);

  return `event-flyers/${eventId}/${Date.now()}.${extension}`;
}

function validateFlyer(file: File) {
  if (!file.type.startsWith("image/")) {
    return "Please select an image file for the event flyer.";
  }

  if (file.size > MAX_FLYER_SIZE) {
    return "The flyer must be 10 MB or smaller.";
  }

  return null;
}

export function EventForm({ mode, event }: EventFormProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [title, setTitle] = useState(event?.title ?? "");
  const [slug, setSlug] = useState(event?.slug ?? "");
  const [description, setDescription] = useState(
    event?.description ?? "",
  );
  const [content, setContent] = useState(event?.content ?? "");
  const [location, setLocation] = useState(event?.location ?? "");

  const [startAt, setStartAt] = useState(
    event?.time_known === false && event.start_at ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(event.start_at)) : toDateTimeLocal(event?.start_at),
  );
  const [timeKnown, setTimeKnown] = useState(event?.time_known ?? true);

  const [endAt, setEndAt] = useState(
    toDateTimeLocal(event?.end_at),
  );

  const [registrationStatus, setRegistrationStatus] =
    useState<RegistrationStatus>(
      event?.registration_status ?? "closed",
    );

  const [capacity, setCapacity] = useState(
    event?.capacity !== null && event?.capacity !== undefined
      ? String(event.capacity)
      : "",
  );

  const [publicationStatus, setPublicationStatus] =
    useState<PublicationStatus>(
      event?.publication_status ?? "draft",
    );

  const [flyerPath] = useState<string | null>(
  event?.flyer_path ?? null,
);

  const [flyerPreview, setFlyerPreview] = useState<string | null>(
    null,
  );

  const [selectedFlyer, setSelectedFlyer] = useState<File | null>(
    null,
  );

  const [removeFlyer, setRemoveFlyer] = useState(false);

  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registrationUrl =
    typeof window !== "undefined" && slug.trim()
      ? `${window.location.origin}/events/${encodeURIComponent(
          slug.trim(),
        )}/register`
      : "";

  const existingFlyerUrl = flyerPath
    ? supabase.storage
        .from("event-flyers")
        .getPublicUrl(flyerPath).data.publicUrl
    : null;

  useEffect(() => {
    let cancelled = false;

    async function generateQr() {
      if (!registrationUrl) {
        setQrDataUrl(null);
        return;
      }

      try {
        const dataUrl = await QRCode.toDataURL(registrationUrl, {
          width: 480,
          margin: 2,
          errorCorrectionLevel: "M",
        });

        if (!cancelled) {
          setQrDataUrl(dataUrl);
        }
      } catch {
        if (!cancelled) {
          setQrDataUrl(null);
        }
      }
    }

    void generateQr();

    return () => {
      cancelled = true;
    };
  }, [registrationUrl]);

  useEffect(() => {
    return () => {
      if (flyerPreview) {
        URL.revokeObjectURL(flyerPreview);
      }
    };
  }, [flyerPreview]);

  function handleFlyerChange(
    inputEvent: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = inputEvent.target.files?.[0];

    if (!file) {
      return;
    }

    const validationError = validateFlyer(file);

    if (validationError) {
      setError(validationError);
      inputEvent.target.value = "";
      return;
    }

    if (flyerPreview) {
      URL.revokeObjectURL(flyerPreview);
    }

    setSelectedFlyer(file);
    setFlyerPreview(URL.createObjectURL(file));
    setRemoveFlyer(false);
    setError(null);
  }

  function handleRemoveFlyer() {
    if (flyerPreview) {
      URL.revokeObjectURL(flyerPreview);
    }

    setSelectedFlyer(null);
    setFlyerPreview(null);
    setRemoveFlyer(true);
    setError(null);
  }

  async function uploadFlyer(eventId: string, file: File) {
    const path = getStoragePath(eventId, file);

    const { error: uploadError } = await supabase.storage
      .from("event-flyers")
      .upload(path, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(
        uploadError.message || "Unable to upload the event flyer.",
      );
    }

    return path;
  }

  async function updateFlyerPath(
    eventId: string,
    path: string | null,
  ) {
    const response = await fetch(`/api/admin/events/${eventId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        flyer_path: path,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error ?? "Unable to update the event flyer.",
      );
    }
  }

  async function deleteStorageFile(path: string) {
    const { error: removeError } = await supabase.storage
      .from("event-flyers")
      .remove([path]);

    if (removeError) {
      console.error("[EVENT FLYER DELETE]", removeError);
    }
  }

  async function handleSubmit(
    formEvent: React.FormEvent<HTMLFormElement>,
  ) {
    formEvent.preventDefault();

    setSaving(true);
    setError(null);

    if (!title.trim()) {
      setError("Event title is required.");
      setSaving(false);
      return;
    }

    if (!slug.trim()) {
      setError("Event slug is required.");
      setSaving(false);
      return;
    }

    if (!startAt && timeKnown) {
      setError("Enter the start date and time, or mark the time as unspecified.");
      setSaving(false);
      return;
    }

    if (endAt && (!startAt || !timeKnown)) {
      setError("An end time requires a known start date and time.");
      setSaving(false);
      return;
    }

    if (endAt && new Date(endAt) < new Date(startAt)) {
      setError("Event end time must be after the start time.");
      setSaving(false);
      return;
    }

    let parsedCapacity: number | null = null;

    if (capacity.trim()) {
      parsedCapacity = Number(capacity);

      if (
        !Number.isInteger(parsedCapacity) ||
        parsedCapacity < 0
      ) {
        setError(
          "Capacity must be a non-negative whole number.",
        );
        setSaving(false);
        return;
      }
    }

    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim(),
        description: description.trim(),
        content,
        location: location.trim(),
        start_at: startAt ? (timeKnown ? new Date(startAt).toISOString() : new Date(`${startAt}T00:00:00+05:30`).toISOString()) : null,
        time_known: timeKnown,
        end_at: endAt
          ? new Date(endAt).toISOString()
          : null,
        registration_status: registrationStatus,
        publication_status: publicationStatus,
        capacity: parsedCapacity,
      };

      const response = await fetch(
        mode === "create"
          ? "/api/admin/events"
          : `/api/admin/events/${event?.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ?? "Unable to save event.",
        );
      }

      const eventId = result.id ?? result.event?.id ?? event?.id;

      if (!eventId) {
        throw new Error(
          "Event was saved but no event ID was returned.",
        );
      }

      let currentFlyerPath =
        mode === "edit" ? flyerPath : null;

      if (selectedFlyer) {
        const newPath = await uploadFlyer(
          eventId,
          selectedFlyer,
        );

        await updateFlyerPath(eventId, newPath);

        if (
          currentFlyerPath &&
          currentFlyerPath !== newPath
        ) {
          await deleteStorageFile(currentFlyerPath);
        }

        currentFlyerPath = newPath;
      } else if (removeFlyer && currentFlyerPath) {
        await updateFlyerPath(eventId, null);
        await deleteStorageFile(currentFlyerPath);
        currentFlyerPath = null;
      }

      router.push(`/admin/events/${eventId}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save event.",
      );
      setSaving(false);
    }
  }

  async function handleCopyUrl() {
    if (!registrationUrl) {
      return;
    }

    try {
      await navigator.clipboard.writeText(registrationUrl);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setError("Unable to copy the registration URL.");
    }
  }

  function handleDownloadQr() {
    if (!qrDataUrl || !slug.trim()) {
      return;
    }

    const anchor = document.createElement("a");

    anchor.href = qrDataUrl;
    anchor.download = `${slug.trim()}-registration-qr.png`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  const displayedFlyer = flyerPreview ?? existingFlyerUrl;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>

        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-chitkaar-teal">
          Events
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          {mode === "create" ? "Create Event" : "Edit Event"}
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-foreground-muted">
          Create and manage an event for the Chitkaar community.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-8"
      >
        <section className="space-y-6">
          <SectionHeading
            title="Event Details"
            description="The core information shown for the event."
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Title" htmlFor="title">
              <input
                id="title"
                required
                value={title}
                onChange={(inputEvent) =>
                  setTitle(inputEvent.target.value)
                }
                placeholder="e.g. Community Clean-Up Drive"
                className="admin-input"
              />
            </Field>

            <Field label="Slug" htmlFor="slug">
              <input
                id="slug"
                required
                value={slug}
                onChange={(inputEvent) =>
                  setSlug(inputEvent.target.value)
                }
                placeholder="community-clean-up-drive"
                className="admin-input"
              />

              <p className="text-xs text-foreground-muted">
                Public URL: /events/
                {slug || "your-event-slug"}
              </p>
            </Field>
          </div>

          <Field label="Description" htmlFor="description">
            <textarea
              id="description"
              value={description}
              onChange={(inputEvent) =>
                setDescription(inputEvent.target.value)
              }
              rows={3}
              placeholder="A short description of the event."
              className="admin-input resize-y"
            />
          </Field>

          <Field label="Content" htmlFor="content">
            <textarea
              id="content"
              value={content}
              onChange={(inputEvent) =>
                setContent(inputEvent.target.value)
              }
              rows={12}
              placeholder="Write the full event content here."
              className="admin-input resize-y font-mono text-sm"
            />

            <p className="text-xs text-foreground-muted">
              This field is currently stored as text. We can
              introduce a richer editor later without changing
              the database model.
            </p>
          </Field>
        </section>

        <div className="border-t border-border" />

        <section className="space-y-6">
          <SectionHeading
            title="Event Flyer"
            description="Upload the official flyer that will be shown with this event."
          />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="space-y-4">
              {displayedFlyer ? (
                <div className="overflow-hidden rounded-2xl border border-border bg-surface-muted">
                  <img
                    src={displayedFlyer}
                    alt={`${title || "Event"} flyer`}
                    className="max-h-[520px] w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-muted px-6 text-center">
                  <ImageIcon className="h-10 w-10 text-foreground-muted" />

                  <p className="mt-3 text-sm font-semibold text-foreground">
                    No flyer uploaded
                  </p>

                  <p className="mt-1 max-w-sm text-sm text-foreground-muted">
                    Add the official event flyer here. Image
                    files up to 10 MB are supported.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted">
                  <Upload className="h-4 w-4" />

                  {displayedFlyer
                    ? "Replace Flyer"
                    : "Upload Flyer"}

                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleFlyerChange}
                    disabled={saving}
                  />
                </label>

                {displayedFlyer ? (
                  <button
                    type="button"
                    onClick={handleRemoveFlyer}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl border border-destructive/20 px-4 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove Flyer
                  </button>
                ) : null}
              </div>

              {selectedFlyer ? (
                <p className="text-xs text-foreground-muted">
                  Selected: {selectedFlyer.name}. The new flyer
                  will be uploaded when you save the event.
                </p>
              ) : null}
            </div>

            <div className="rounded-2xl border border-border bg-surface-muted p-5">
              <p className="text-sm font-semibold text-foreground">
                Flyer workflow
              </p>

              <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground-muted">
                <li>• Upload to add or replace the flyer.</li>
                <li>• Remove it when no flyer is required.</li>
                <li>• The flyer is stored in Supabase Storage.</li>
                <li>• The public event page can display it.</li>
              </ul>
            </div>
          </div>
        </section>

        <div className="border-t border-border" />

        <section className="space-y-6">
          <SectionHeading
            title="Schedule & Location"
            description="When and where the event takes place."
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Start" htmlFor="start-at">
              <input
                id="start-at"
                type={timeKnown ? "datetime-local" : "date"}
                required={timeKnown}
                value={startAt}
                onChange={(inputEvent) =>
                  setStartAt(inputEvent.target.value)
                }
                className="admin-input"
              />
            </Field>

            <Field label="End" htmlFor="end-at">
              <input
                id="end-at"
                type="datetime-local"
                disabled={!timeKnown}
                value={endAt}
                min={startAt || undefined}
                onChange={(inputEvent) =>
                  setEndAt(inputEvent.target.value)
                }
                className="admin-input"
              />

              <p className="text-xs text-foreground-muted">
                Leave empty if the event has no defined end
                time.
              </p>
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={!timeKnown} onChange={(e) => { setTimeKnown(!e.target.checked); setStartAt(""); setEndAt(""); }} /> Time not specified (date optional)</label>

          <Field label="Location" htmlFor="location">
            <input
              id="location"
              value={location}
              onChange={(inputEvent) =>
                setLocation(inputEvent.target.value)
              }
              placeholder="e.g. Prayagraj, Uttar Pradesh"
              className="admin-input"
            />
          </Field>
        </section>

        <div className="border-t border-border" />

        <section className="space-y-6">
          <SectionHeading
            title="Registration"
            description="Control whether people can register and whether the event has a capacity."
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              label="Registration Status"
              htmlFor="registration-status"
            >
              <select
                id="registration-status"
                value={registrationStatus}
                onChange={(inputEvent) =>
                  setRegistrationStatus(
                    inputEvent.target.value as RegistrationStatus,
                  )
                }
                className="admin-input"
              >
                <option value="closed">Closed</option>
                <option value="open">Open</option>
              </select>
            </Field>

            <Field label="Capacity" htmlFor="capacity">
              <input
                id="capacity"
                type="number"
                min="0"
                step="1"
                value={capacity}
                onChange={(inputEvent) =>
                  setCapacity(inputEvent.target.value)
                }
                placeholder="Leave empty for unlimited"
                className="admin-input"
              />

              <p className="text-xs text-foreground-muted">
                Leave empty for no capacity limit.
              </p>
            </Field>
          </div>
        </section>

        <div className="border-t border-border" />

        <section className="space-y-6">
          <SectionHeading
            title="Registration QR"
            description="The QR code points directly to this event's registration page."
          />

          <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
            <div className="flex min-h-72 items-center justify-center rounded-2xl border border-border bg-white p-5">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Event registration QR code"
                  className="h-60 w-60"
                />
              ) : (
                <div className="text-center">
                  <QrCode className="mx-auto h-10 w-10 text-foreground-muted" />

                  <p className="mt-3 text-sm font-semibold text-foreground">
                    QR preview will appear here
                  </p>

                  <p className="mt-1 text-xs leading-5 text-foreground-muted">
                    Enter an event slug to generate the
                    registration QR.
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Registration URL
                </p>

                <div className="mt-2 break-all rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-foreground-muted">
                  {registrationUrl ||
                    "Enter an event slug to generate the registration URL."}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  disabled={!registrationUrl || saving}
                  className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Copy className="h-4 w-4" />
                  {copied ? "Copied" : "Copy URL"}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadQr}
                  disabled={!qrDataUrl || saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  Download QR
                </button>

                {registrationUrl ? (
                  <a
                    href={registrationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Registration
                  </a>
                ) : null}
              </div>

              <div className="rounded-2xl border border-chitkaar-teal/20 bg-chitkaar-teal/5 p-4">
                <p className="text-sm font-semibold text-foreground">
                  QR behavior
                </p>

                <p className="mt-1 text-sm leading-6 text-foreground-muted">
                  The QR is generated from the event slug and
                  does not need to be stored in the database.
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="border-t border-border" />

        <section className="space-y-6">
          <SectionHeading
            title="Publication"
            description="Control where this event is in the content workflow."
          />

          <Field
            label="Publication Status"
            htmlFor="publication-status"
          >
            <select
              id="publication-status"
              value={publicationStatus}
              onChange={(inputEvent) =>
                setPublicationStatus(
                  inputEvent.target.value as PublicationStatus,
                )
              }
              className="admin-input"
            >
              {PUBLICATION_STATUSES.map((status) => (
                <option
                  key={status.value}
                  value={status.value}
                >
                  {status.label}
                </option>
              ))}
            </select>

            <p className="text-xs text-foreground-muted">
              {
                PUBLICATION_STATUSES.find(
                  (status) =>
                    status.value === publicationStatus,
                )?.description
              }
            </p>
          </Field>
        </section>

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-end">
          <Link
            href="/admin/events"
            className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-foreground-muted hover:bg-surface-muted hover:text-foreground"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}

            {saving
              ? "Saving..."
              : mode === "create"
                ? "Create Event"
                : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground">
        {title}
      </h2>

      <p className="mt-1 text-sm leading-6 text-foreground-muted">
        {description}
      </p>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={htmlFor}
        className="text-sm font-semibold text-foreground"
      >
        {label}
      </label>

      {children}
    </div>
  );
}
