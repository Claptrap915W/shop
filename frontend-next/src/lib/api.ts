export const DJANGO_API_ORIGIN = (
  process.env.DJANGO_API_ORIGIN ?? 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

export function toProxyMediaPath(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('/media/')) return url;

  try {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith('/media/')) {
      return parsed.pathname;
    }
    return url;
  } catch {
    return null;
  }
}
