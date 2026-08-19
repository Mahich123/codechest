import { Hono } from "hono";
import { cors } from "hono/cors";
import { snippetRoutes } from "./routes/snippets";

const app = new Hono();

app.use("/api/*", cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:5173" }));

app.get("/", (c) => c.json({ name: "codechest", status: "ok" }));
app.get("/health", (c) => c.json({ status: "ok" }));

// Chained so the RPC client can infer every route from `AppType`.
const routes = app.route("/api/snippets", snippetRoutes);

export type AppType = typeof routes;
export { app };
