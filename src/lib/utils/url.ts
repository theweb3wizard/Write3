export function getAppUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    const url = new URL(process.env.NEXT_PUBLIC_APP_URL);
    // Public Vercel hosts are HTTPS; avoid indexing redirect-only HTTP URLs.
    if (url.protocol === "http:" && url.hostname.endsWith(".vercel.app")) url.protocol = "https:";
    return url.origin;
  }
  const vercelUrl = process.env.NEXT_PUBLIC_VERCEL_URL || process.env.VERCEL_URL;
  if (vercelUrl) {
    return `https://${vercelUrl}`;
  }
  return "http://localhost:3000";
}
