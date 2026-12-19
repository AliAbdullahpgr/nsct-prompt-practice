import { auth } from "@/lib/auth/server";

const handlers = auth.handler();

type Handler = (typeof handlers)["GET"];

/**
 * The admin team is managed only through this app's server actions, which check each admin's scope.
 * Blocking the organization endpoints here stops a browser from calling them directly to get around that.
 */
function withoutOrganization(handler: Handler): Handler {
  return (request, context) => {
    if (new URL(request.url).pathname.includes("/api/auth/organization/")) {
      return Promise.resolve(Response.json({ message: "Not available" }, { status: 403 }));
    }
    return handler(request, context);
  };
}

export const GET = withoutOrganization(handlers.GET);
export const POST = withoutOrganization(handlers.POST);
export const PUT = withoutOrganization(handlers.PUT);
export const PATCH = withoutOrganization(handlers.PATCH);
export const DELETE = withoutOrganization(handlers.DELETE);
