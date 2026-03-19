/**
 * In development, route requests through the Vite proxy middleware to bypass CORS.
 * In production (built app served on same origin or with CORS configured), use the URL directly.
 */
export function proxyUrl(url: string): string {
  if (import.meta.env.DEV) {
    return `/wp-proxy/${encodeURIComponent(url)}`;
  }
  return url;
}
