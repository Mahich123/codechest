import { createRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { createSnippet } from "../lib/api";
import { LANGUAGES } from "../lib/highlight";
import { rootRoute } from "./root";

const EXPIRY_OPTIONS = [
  { label: "Never", hours: null },
  { label: "1 hour", hours: 1 },
  { label: "1 day", hours: 24 },
  { label: "7 days", hours: 24 * 7 },
] as const;

function expiresAtFrom(hours: number | null): string | null {
  return hours === null ? null : new Date(Date.now() + hours * 3_600_000).toISOString();
}

function CreatePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState<string>("plaintext");
  const [content, setContent] = useState("");
  const [expiryIndex, setExpiryIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const snippet = await createSnippet({
        title: title.trim(),
        language,
        content,
        expiresAt: expiresAtFrom(EXPIRY_OPTIONS[expiryIndex].hours),
      });
      await navigate({ to: "/s/$id", params: { id: snippet.id } });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
      setSaving(false);
    }
  }

  const canSubmit = title.trim().length > 0 && content.length > 0 && !saving;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto]">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            placeholder="What does this snippet do?"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:focus:border-slate-300"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Language</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:focus:border-slate-300"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Expires</span>
          <select
            value={expiryIndex}
            onChange={(e) => setExpiryIndex(Number(e.target.value))}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:focus:border-slate-300"
          >
            {EXPIRY_OPTIONS.map((option, index) => (
              <option key={option.label} value={index}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Code</span>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={18}
          spellCheck={false}
          placeholder="Paste your code here…"
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:focus:border-slate-300"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
      >
        {saving ? "Saving…" : "Create snippet"}
      </button>
    </form>
  );
}

export const createSnippetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: CreatePage,
});
