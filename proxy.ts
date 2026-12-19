import { auth } from "@/lib/auth/server";

export default auth.middleware({ loginUrl: "/" });

export const config = { matcher: ["/practice/:path*", "/test/:path*", "/report/:path*", "/profile", "/admin/:path*"] };
