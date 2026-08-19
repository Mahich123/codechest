import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { Hono } from "hono";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "../db";
import { snippets } from "../db/schema";

const MAX_CONTENT_LENGTH = 100_000;
const ID_LENGTH = 10;

const createSnippetSchema = z.object({
  title: z.string().trim().min(1).max(200),
  language: z.string().trim().min(1).max(50).default("plaintext"),
  content: z.string().min(1).max(MAX_CONTENT_LENGTH),
  expiresAt: z.iso.datetime({ offset: true }).nullish(),
});

// A snippet is readable while it has no expiry, or its expiry is still in the future.
const notExpired = or(isNull(snippets.expiresAt), gt(snippets.expiresAt, sql`now()`));

export const snippetRoutes = new Hono()
  .post(
    "/",
    zValidator("json", createSnippetSchema, (result, c) => {
      if (!result.success) {
        return c.json({ error: "Invalid snippet", issues: z.treeifyError(result.error) }, 400);
      }
    }),
    async (c) => {
      const { title, language, content, expiresAt } = c.req.valid("json");

      const [snippet] = await db
        .insert(snippets)
        .values({
          id: nanoid(ID_LENGTH),
          title,
          language,
          content,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
        })
        .returning();

      // `returning()` is typed as an array, so narrow it — the RPC response type
      // is inferred from this handler and should not leak `undefined`.
      if (!snippet) {
        throw new Error("Insert returned no row");
      }

      return c.json(snippet, 201);
    },
  )
  .get("/", async (c) => {
    const recent = await db
      .select({
        id: snippets.id,
        title: snippets.title,
        language: snippets.language,
        views: snippets.views,
        createdAt: snippets.createdAt,
      })
      .from(snippets)
      .where(notExpired)
      .orderBy(desc(snippets.createdAt))
      .limit(20);

    return c.json(recent);
  })
  .get("/:id", async (c) => {
    // Reading a snippet counts as a view, so update and return it in one round trip.
    const [snippet] = await db
      .update(snippets)
      .set({ views: sql`${snippets.views} + 1` })
      .where(and(eq(snippets.id, c.req.param("id")), notExpired))
      .returning();

    if (!snippet) {
      return c.json({ error: "Snippet not found" }, 404);
    }

    return c.json(snippet);
  });
