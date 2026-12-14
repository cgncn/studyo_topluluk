/** Who may open the startup panel (task 6.2). Pure, so it is tested without a browser. */
export type Role = 'admin' | 'startup' | 'member';

export interface ProfileAccess {
  role: Role;
  startup_id: string | null;
  suspended_at: string | null;
}

export interface Startup {
  id: string;
  name: string;
  sector: string | null;
  membership: 'studio' | 'independent' | 'none';
  panel_enabled: boolean;
}

export type Access =
  | { kind: 'no-access'; reason: 'not-invited' | 'suspended' | 'panel-closed' }
  | { kind: 'startup'; startup: Startup }
  | { kind: 'admin' };

/**
 * A startup user gets their panel while it is open; the database hides a closed panel's startup
 * row, so a missing startup means the panel is closed. Admins get the site management area
 * (task 6.8). Everyone else is told the panel is by invitation.
 */
export function accessFor(profile: ProfileAccess | null, startup: Startup | null): Access {
  if (!profile) return { kind: 'no-access', reason: 'not-invited' };
  if (profile.suspended_at) return { kind: 'no-access', reason: 'suspended' };
  if (profile.role === 'admin') return { kind: 'admin' };
  if (profile.role !== 'startup' || !profile.startup_id)
    return { kind: 'no-access', reason: 'not-invited' };
  if (!startup || !startup.panel_enabled) return { kind: 'no-access', reason: 'panel-closed' };
  return { kind: 'startup', startup };
}

/** Only Stüdyo members carry the badge (independent startups do not). */
export const showsStudioBadge = (s: Pick<Startup, 'membership'>) => s.membership === 'studio';

/** The aal claim of an access token, read without verifying (the database does that). */
export function aalOf(token: string | undefined): string | null {
  if (!token) return null;
  try {
    const payload = token.split('.')[1] ?? '';
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const aal = (JSON.parse(json) as { aal?: unknown }).aal;
    return typeof aal === 'string' ? aal : null;
  } catch {
    return null;
  }
}
