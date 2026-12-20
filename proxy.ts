import { auth } from "@/lib/auth/server";

// The invitation page is open to signed-out visitors, but still has to pass through here: this is where the
// one-time code Google sign-in returns with is exchanged for a session.
export default auth.middleware({ loginUrl: "/", publicRoutes: ["/auth/accept-invitation"] });

export const config = {
  matcher: ["/practice/:path*", "/test/:path*", "/report/:path*", "/profile", "/admin/:path*", "/auth/accept-invitation"],
};
