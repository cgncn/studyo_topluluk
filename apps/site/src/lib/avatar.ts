/** Public URL of a profile photo in the avatars bucket; null when there is none. */
export function avatarUrl(
  path: string | null | undefined,
  base: string | undefined,
): string | null {
  if (!path || !base) return null;
  return `${base.replace(/\/$/, '')}/storage/v1/object/public/avatars/${path
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
}

/** Up to two initials for the placeholder when there is no photo. */
export const initials = (name: string | null | undefined): string =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toLocaleUpperCase('tr'))
    .join('') || '?';
