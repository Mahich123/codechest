import { createHighlighter, type Highlighter } from "shiki";

export const LANGUAGES = [
  "plaintext",
  "typescript",
  "javascript",
  "tsx",
  "jsx",
  "python",
  "rust",
  "go",
  "java",
  "sql",
  "bash",
  "json",
  "yaml",
  "html",
  "css",
  "markdown",
] as const;

export type Language = (typeof LANGUAGES)[number];

const THEMES = { light: "github-light", dark: "github-dark" } as const;

let highlighterPromise: Promise<Highlighter> | undefined;

// One highlighter instance for the whole app — creating it loads the wasm engine,
// so it is shared and reused rather than rebuilt per render.
function getHighlighter(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({
    themes: Object.values(THEMES),
    langs: LANGUAGES.filter((lang) => lang !== "plaintext"),
  });
  return highlighterPromise;
}

export async function highlight(code: string, lang: string): Promise<string> {
  const highlighter = await getHighlighter();
  const loaded = highlighter.getLoadedLanguages();
  const resolved = loaded.includes(lang) ? lang : "text";

  return highlighter.codeToHtml(code, {
    lang: resolved,
    themes: THEMES,
    defaultColor: false,
  });
}
