import { app } from "./app";

export type { AppType } from "./app";

export default {
  port: Number(Bun.env.BACKEND_PORT ?? 3000),
  fetch: app.fetch,
};
