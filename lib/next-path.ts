/** Only same-site paths, so a link can't send someone to another site after signing in. */
export function safeNext(value: unknown) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")
    ? value
    : "/practice";
}
