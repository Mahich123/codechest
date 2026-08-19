import type { AppType } from "backend/app";
import { hc, type InferRequestType, type InferResponseType } from "hono/client";

const baseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export const client = hc<AppType>(baseUrl);

const snippetById = client.api.snippets[":id"];

/** Inferred from the backend routes — dates arrive as ISO strings, not Date objects. */
export type Snippet = InferResponseType<typeof snippetById.$get, 200>;
export type SnippetSummary = InferResponseType<typeof client.api.snippets.$get, 200>[number];
export type NewSnippet = InferRequestType<typeof client.api.snippets.$post>["json"];

export async function createSnippet(input: NewSnippet): Promise<Snippet> {
  const res = await client.api.snippets.$post({ json: input });

  if (res.status !== 201) {
    throw new Error("Could not save that snippet. Check the fields and try again.");
  }

  return res.json();
}

export async function fetchSnippet(id: string): Promise<Snippet> {
  const res = await snippetById.$get({ param: { id } });

  if (res.status !== 200) {
    throw new Error("This snippet does not exist, or it has expired.");
  }

  return res.json();
}

export async function fetchRecentSnippets(): Promise<SnippetSummary[]> {
  const res = await client.api.snippets.$get();

  if (!res.ok) {
    throw new Error("Could not load recent snippets.");
  }

  return res.json();
}
