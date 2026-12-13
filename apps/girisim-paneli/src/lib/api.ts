import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePanel } from '../auth/panel';
import type { Milestone, ReferralStatus, Unit } from './model';
import { supabase } from './supabase';

/** Data of the startup panel. Every query is scoped to the panel's startup; RLS does the same. */

export interface KpiDefinition {
  id: string;
  startup_id: string | null;
  name: string;
  unit: Unit;
  sort: number;
  archived: boolean;
}
export interface KpiMeasurement {
  id: string;
  kpi_id: string;
  period: string;
  value: number;
  updated_at: string;
}
export interface Achievement {
  id: string;
  title: string;
  description: string | null;
  achieved_on: string | null;
  link_url: string | null;
  startup_approved: boolean;
  referral_id: string | null;
}
export interface Referral {
  id: string;
  title: string;
  summary: string | null;
  link_url: string | null;
  deadline_at: string | null;
  status: ReferralStatus | null;
  created_at: string;
}

const fail = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

export function useMilestones() {
  const { startup } = usePanel();
  return useQuery({
    queryKey: ['milestones', startup.id],
    queryFn: async (): Promise<Milestone[]> => {
      const { data, error } = await supabase
        .from('startup_milestones')
        .select('id, title, description, due_date, done_at, sort, source')
        .eq('startup_id', startup.id)
        .order('sort')
        .order('created_at');
      fail(error);
      return (data ?? []) as Milestone[];
    },
  });
}

export function useKpis() {
  const { startup } = usePanel();
  return useQuery({
    queryKey: ['kpis', startup.id],
    queryFn: async () => {
      const [defs, values] = await Promise.all([
        supabase
          .from('kpi_definitions')
          .select('id, startup_id, name, unit, sort, archived')
          .or(`startup_id.is.null,startup_id.eq.${startup.id}`)
          .order('sort')
          .order('name'),
        supabase
          .from('kpi_measurements')
          .select('id, kpi_id, period, value, updated_at')
          .eq('startup_id', startup.id)
          .order('period'),
      ]);
      fail(defs.error);
      fail(values.error);
      return {
        definitions: (defs.data ?? []) as KpiDefinition[],
        measurements: ((values.data ?? []) as KpiMeasurement[]).map((m) => ({
          ...m,
          value: Number(m.value),
        })),
      };
    },
  });
}

export function useAchievements() {
  const { startup } = usePanel();
  return useQuery({
    queryKey: ['achievements', startup.id],
    queryFn: async (): Promise<Achievement[]> => {
      const { data, error } = await supabase
        .from('achievements')
        .select('id, title, description, achieved_on, link_url, startup_approved, referral_id')
        .eq('startup_id', startup.id)
        .order('achieved_on', { ascending: false, nullsFirst: true });
      fail(error);
      return (data ?? []) as Achievement[];
    },
  });
}

export function useReferrals() {
  const { startup } = usePanel();
  return useQuery({
    queryKey: ['referrals', startup.id],
    queryFn: async (): Promise<Referral[]> => {
      const { data, error } = await supabase
        .from('referrals')
        .select('id, title, summary, link_url, deadline_at, status, created_at')
        .eq('startup_id', startup.id)
        .order('created_at', { ascending: false });
      fail(error);
      return (data ?? []) as Referral[];
    },
  });
}

/**
 * A write of the panel. In the admin's read-only view it never runs: the call is refused before
 * any request leaves the browser (task 6.8).
 */
export function usePanelWrite<T>(
  run: (input: T, startupId: string) => Promise<{ error: { message: string } | null }>,
  keys: string[],
) {
  const { startup, readOnly } = usePanel();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: T) => {
      if (readOnly) throw new Error('Salt okunur görüntülemede değişiklik yapılamaz.');
      const { error } = await run(input, startup.id);
      if (error) throw new Error(dbMessage(error.message));
    },
    onSettled: () =>
      Promise.all(keys.map((k) => queryClient.invalidateQueries({ queryKey: [k, startup.id] }))),
  });
}

export function dbMessage(message: string): string {
  if (message.includes('future_period')) return 'Gelecek bir ay için değer girilemez.';
  if (message.includes('kpi_not_available')) return 'Bu KPI girişimine ait değil.';
  if (message.includes('kpi_definitions_name') || message.includes('duplicate'))
    return 'Bu adla bir kayıt zaten var.';
  if (message.includes('source_is_set_by_the_system')) return 'Bu kaydın kaynağı değiştirilemez.';
  if (message.includes('row-level security') || message.includes('permission denied'))
    return 'Bu işlem için yetkin yok. Panelin kapanmış olabilir; sayfayı yenile.';
  return message;
}
