import index from "./web/index.html";
import { encodeToTimedSignals } from "./protocol/encode";

Bun.serve({
  routes: {
    "/": index,
    "/api/encode": (req) => {
      const url = new URL(req.url);
      const msg = url.searchParams.get("msg") ?? "5.22, 0.18, 9.81";
      return Response.json(encodeToTimedSignals(msg));
    },
  },
  development: { hmr: true, console: true },
});