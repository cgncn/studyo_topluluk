/**
 * Where a visitor was going before the account step (Girişimler cards, task 4B.14). The first
 * button a signed-out visitor presses sends them to /giris?next=<target>; the target is kept in
 * localStorage for an hour, so it survives the OAuth round trip and the e-mail link, and the
 * profile page opens it once the account (and the welcome step) is done. Only same-site paths.
 */
export const NEXT_KEY = 'st-next';
const TTL = 60 * 60 * 1000;

/** A same-site path such as "/fikrini-getir", or null for anything else. */
export function safeNext(value: string | null | undefined): string | null {
  if (!value || value.length > 300) return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null;
  if (/^\/giris(?:[/?#]|$)/.test(value)) return null;
  return value;
}

/** The account screen, keeping the target. New visitors see "Hesap oluştur" first. */
export const accountHref = (next: string, signup = true) =>
  `/giris?${signup ? 'kayit=1&' : ''}next=${encodeURIComponent(next)}`;

interface Store {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function rememberNext(store: Store, value: string | null, now = Date.now()): void {
  const next = safeNext(value);
  if (next) store.setItem(NEXT_KEY, JSON.stringify({ next, at: now }));
}

/** Reads and forgets the target; an hour-old one is dropped. */
export function takeNext(store: Store, now = Date.now()): string | null {
  const raw = store.getItem(NEXT_KEY);
  if (!raw) return null;
  store.removeItem(NEXT_KEY);
  try {
    const { next, at } = JSON.parse(raw) as { next?: string; at?: number };
    if (typeof at !== 'number' || now - at > TTL) return null;
    return safeNext(next);
  } catch {
    return null;
  }
}

/** A Supabase session is stored under sb-<project>-auth-token; enough to pick a link target. */
export const hasSession = (store: Pick<Storage, 'length' | 'key'>): boolean => {
  for (let i = 0; i < store.length; i++)
    if (/^sb-.+-auth-token$/.test(store.key(i) ?? '')) return true;
  return false;
};
