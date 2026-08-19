import { createRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { fetchSnippet } from "../lib/api";
import { highlight } from "../lib/highlight";
import { CopyButton } from "../components/CopyButton";
import { rootRoute } from "./root";

function SnippetPage() {
  const snippet = snippetRoute.useLoaderData();
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    highlight(snippet.content, snippet.language).then((result) => {
      if (active) setHtml(result);
    });
    return () => {
      active = false;
    };
  }, [snippet.content, snippet.language]);

  const shareUrl = `${window.location.origin}/s/${snippet.id}`;

  return (
    <article className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{snippet.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {snippet.language} · {new Date(snippet.createdAt).toLocaleString()} ·{" "}
            {snippet.views === 1 ? "1 view" : `${snippet.views} views`}
            {snippet.expiresAt &&
              ` · expires ${new Date(snippet.expiresAt).toLocaleString()}`}
          </p>
        </div>
        <div className="flex gap-2">
          <CopyButton value={shareUrl} label="Copy link" copiedLabel="Link copied" />
          <CopyButton value={snippet.content} label="Copy code" copiedLabel="Code copied" />
        </div>
      </header>

      {html ? (
        <div
          className="overflow-x-auto rounded-md border border-slate-200 p-4 text-sm dark:border-slate-800 [&_pre]:bg-transparent"
          // Shiki returns a sanitized, self-contained <pre> for the snippet source.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="overflow-x-auto rounded-md border border-slate-200 p-4 font-mono text-sm dark:border-slate-800">
          {snippet.content}
        </pre>
      )}
    </article>
  );
}

export const snippetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/s/$id",
  loader: ({ params }) => fetchSnippet(params.id),
  component: SnippetPage,
  errorComponent: ({ error }) => (
    <p role="alert" className="text-slate-600 dark:text-slate-400">
      {error.message}
    </p>
  ),
  pendingComponent: () => (
    <p className="text-slate-600 dark:text-slate-400">Loading snippet…</p>
  ),
});
