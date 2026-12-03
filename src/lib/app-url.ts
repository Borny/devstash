// Base URL for absolute links (e.g. in emails). Taken from config rather than
// the request's Host header, which a client can spoof.
export function getAppUrl(): string {
  const url = process.env.APP_URL ?? process.env.AUTH_URL;
  if (url) return url.replace(/\/$/, "");
  if (process.env.NODE_ENV !== "production") return "http://localhost:3000";
  throw new Error("APP_URL is not set");
}
