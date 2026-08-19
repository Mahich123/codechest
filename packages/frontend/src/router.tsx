import { createRouter } from "@tanstack/react-router";
import { createSnippetRoute } from "./routes/create";
import { rootRoute } from "./routes/root";
import { snippetRoute } from "./routes/snippet";

const routeTree = rootRoute.addChildren([createSnippetRoute, snippetRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
