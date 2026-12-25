import worker from "./retirement/worker.mjs";

// Keep manual Next.js starts retired as well. Public builds package only the Worker.
export function middleware(request: Request) {
  return worker.fetch(request);
}

export const config = { matcher: ["/:path*"] };
