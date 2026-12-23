"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { ProjectPhotos } from "./project-photos";

type ProgramFormProps = {
  mode: "create" | "edit";
  program?: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    content: string;
    status: "draft" | "published";
  };
};

export function ProgramForm({ mode, program }: ProgramFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(program?.title ?? "");
  const [slug, setSlug] = useState(program?.slug ?? "");
  const [description, setDescription] = useState(
    program?.description ?? "",
  );
  const [content, setContent] = useState(program?.content ?? "");
  const [status, setStatus] = useState<"draft" | "published">(
    program?.status ?? "draft",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSaving(true);
    setError(null);

    try {
      const response = await fetch(
        mode === "create"
          ? "/api/admin/programs"
          : `/api/admin/programs/${program?.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            slug,
            description,
            content,
            status,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Unable to save program.");
      }

      router.push("/admin/programs");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save program.",
      );
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <Link
          href="/admin/programs"
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Programs
        </Link>

        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-chitkaar-teal">
          Programs
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          {mode === "create" ? "Create Program" : "Edit Program"}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-border bg-surface p-6 shadow-soft sm:p-8"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Title" htmlFor="title">
            <input
              id="title"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Chitkaar Education Initiative"
              className="admin-input"
            />
          </Field>

          <Field label="Slug" htmlFor="slug">
            <input
              id="slug"
              required
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="education-initiative"
              className="admin-input"
            />
          </Field>
        </div>

        <Field label="Description" htmlFor="description">
          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            placeholder="A short description of the program."
            className="admin-input resize-y"
          />
        </Field>

        <Field label="Content" htmlFor="content">
          <textarea
            id="content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={12}
            placeholder="Write the full program content here."
            className="admin-input resize-y font-mono text-sm"
          />
        </Field>

        <Field label="Status" htmlFor="status">
          <select
            id="status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "draft" | "published")
            }
            className="admin-input"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </Field>

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-3 border-t border-border pt-6">
          <Link
            href="/admin/programs"
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-foreground-muted hover:bg-surface-muted hover:text-foreground"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}

            {saving ? "Saving..." : "Save Program"}
          </button>
        </div>
      </form>
      {mode === "edit" && program ? <ProjectPhotos programId={program.id} /> : <p className="text-sm text-foreground-muted">Save the project first, then add its photos from the edit page.</p>}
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
