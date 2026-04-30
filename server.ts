import index from "./web/index.html";
import { encodeToTimedSignals } from "./protocol/encode";

const isProd =
  process.env.NODE_ENV === "production" || process.env.BUN_ENV === "production";

Bun.serve({
  hostname: "0.0.0.0",
  port: Number(process.env.PORT ?? 3000),
  routes: {
    "/": index,
    "/api/encode": (req) => {
      const url = new URL(req.url);
      const msg = url.searchParams.get("msg") ?? "Here is the missing variable for the gravity equation. Use this to save humanity.";
      return Response.json(encodeToTimedSignals(msg));
    },
  },
  development: isProd ? undefined : { hmr: true, console: true },
});