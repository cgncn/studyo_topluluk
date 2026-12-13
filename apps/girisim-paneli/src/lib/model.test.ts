import { describe, expect, it } from 'vitest';
import {
  daysBetween,
  defaultPeriod,
  istanbulToday,
  milestoneState,
  parseAmount,
  periodLabel,
  periodShort,
  recentPeriods,
  referralEffect,
} from './model';

describe('milestoneState', () => {
  const today = '2026-12-13';
  it('reads done, overdue, soon and open', () => {
    expect(milestoneState({ due_date: '2026-12-01', done_at: '2026-12-02' }, today)).toBe('done');
    expect(milestoneState({ due_date: '2026-12-12', done_at: null }, today)).toBe('overdue');
    expect(milestoneState({ due_date: '2026-12-20', done_at: null }, today)).toBe('soon');
    expect(milestoneState({ due_date: '2026-12-21', done_at: null }, today)).toBe('open');
    expect(milestoneState({ due_date: null, done_at: null }, today)).toBe('open');
  });
  it('counts days across months', () => {
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
  });
});

describe('periods', () => {
  it('lists the last months, newest first, across a year', () => {
    expect(recentPeriods('2027-02-15', 3)).toEqual(['2027-02-01', '2027-01-01', '2026-12-01']);
    expect(defaultPeriod('2027-01-01')).toBe('2026-12-01');
  });
  it('labels a period', () => {
    expect(periodLabel('2026-11-01')).toBe('Kasım 2026');
    expect(periodShort('2026-11-01')).toBe('11/2026');
  });
  it('knows the Istanbul day', () => {
    expect(istanbulToday(new Date('2026-12-31T21:30:00Z'))).toBe('2027-01-01');
  });
});

describe('parseAmount', () => {
  it('accepts the panel number format', () => {
    expect(parseAmount('18,810,000')).toBe(18810000);
    expect(parseAmount('12.5')).toBe(12.5);
    expect(parseAmount('0')).toBe(0);
  });
  it('refuses the rest', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('-3')).toBeNull();
    expect(parseAmount('12,5')).toBe(125);
    expect(parseAmount('bir')).toBeNull();
  });
});

describe('referralEffect', () => {
  it('says what a step does', () => {
    expect(referralEffect('will_apply', true)).toMatch(/yol haritana/);
    expect(referralEffect('accepted', false)).toMatch(/taslak/);
    expect(referralEffect('passed', false)).toBeNull();
  });
});
