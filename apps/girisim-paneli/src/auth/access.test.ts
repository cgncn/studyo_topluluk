import { describe, expect, it } from 'vitest';
import { aalOf, accessFor, showsStudioBadge, type Startup } from './access';

const startup: Startup = {
  id: 's1',
  name: 'Örnek Girişim',
  sector: null,
  membership: 'studio',
  panel_enabled: true,
};

describe('accessFor', () => {
  it('opens the panel for an invited startup user', () => {
    expect(accessFor({ role: 'startup', startup_id: 's1', suspended_at: null }, startup)).toEqual({
      kind: 'startup',
      startup,
    });
  });
  it('shuts a closed panel', () => {
    expect(
      accessFor({ role: 'startup', startup_id: 's1', suspended_at: null }, null),
    ).toMatchObject({ kind: 'no-access', reason: 'panel-closed' });
    expect(
      accessFor(
        { role: 'startup', startup_id: 's1', suspended_at: null },
        { ...startup, panel_enabled: false },
      ),
    ).toMatchObject({ reason: 'panel-closed' });
  });
  it('keeps members and suspended users out', () => {
    expect(accessFor({ role: 'member', startup_id: null, suspended_at: null }, null)).toMatchObject(
      { reason: 'not-invited' },
    );
    expect(
      accessFor({ role: 'startup', startup_id: 's1', suspended_at: '2026-12-13' }, startup),
    ).toMatchObject({ reason: 'suspended' });
    expect(accessFor(null, null)).toMatchObject({ reason: 'not-invited' });
  });
  it('sends admins to site management', () => {
    expect(accessFor({ role: 'admin', startup_id: null, suspended_at: null }, null)).toEqual({
      kind: 'admin',
    });
  });
});

describe('showsStudioBadge', () => {
  it('only for Stüdyo members', () => {
    expect(showsStudioBadge({ membership: 'studio' })).toBe(true);
    expect(showsStudioBadge({ membership: 'independent' })).toBe(false);
  });
});

describe('aalOf', () => {
  it('reads the claim', () => {
    const token = `x.${btoa(JSON.stringify({ aal: 'aal2' }))}.y`;
    expect(aalOf(token)).toBe('aal2');
    expect(aalOf('bad')).toBeNull();
    expect(aalOf(undefined)).toBeNull();
  });
});
