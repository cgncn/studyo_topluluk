import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Startup } from '../../auth/access';
import { supabase } from '../../lib/supabase';
import { adminMessage, type Role } from './model';

/** Data of Site yönetimi (task 6.8). Member actions are checked again in the database (aal2). */

export interface AdminStartup {
  id: string;
  name: string;
  membership: Startup['membership'];
  panel_enabled: boolean;
  users: number;
  invites: number;
  milestones_done: number;
  milestones_total: number;
  last_kpi_period: string | null;
}
export interface AdminMember {
  id: string;
  full_name: string | null;
  email: string;
  role: Role;
  startup_name: string | null;
  suspended_at: string | null;
  created_at: string;
  last_sign_in_at: string | null;
}
export interface Template {
  id: string;
  title: string;
  description: string | null;
  sort: number;
}
export interface CommonKpi {
  id: string;
  name: string;
  unit: string;
  sort: number;
  archived: boolean;
}
export interface ReminderRow {
  id: string;
  created_at: string;
  email: string;
  kind: 'kpi' | 'milestone';
  status: 'sent' | 'failed' | 'logged';
  error: string | null;
}
export interface AuditRow {
  id: number;
  created_at: string;
  actor: string | null;
  table_name: string;
  action: string;
  columns: string[];
}

async function run<T>(
  p: PromiseLike<{ data: T | null; error: { message: string } | null }>,
): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(adminMessage(error.message));
  return data as T;
}

export const useAdminStartups = () =>
  useQuery({
    queryKey: ['admin-startups'],
    queryFn: () => run<AdminStartup[]>(supabase.rpc('admin_startups')),
  });

export const useStartup = (id: string) =>
  useQuery({
    queryKey: ['admin-startup', id],
    queryFn: () =>
      run<Startup | null>(
        supabase
          .from('startups')
          .select('id, name, sector, membership, panel_enabled')
          .eq('id', id)
          .maybeSingle(),
      ),
  });

export const useMembers = (search: string, enabled: boolean) =>
  useQuery({
    queryKey: ['admin-members', search],
    enabled,
    queryFn: () => run<AdminMember[]>(supabase.rpc('admin_members', { p_search: search || null })),
  });

export const useTemplates = () =>
  useQuery({
    queryKey: ['admin-templates'],
    queryFn: async () => {
      const [templates, kpis] = await Promise.all([
        run<Template[]>(
          supabase.from('milestone_templates').select('id, title, description, sort').order('sort'),
        ),
        run<CommonKpi[]>(
          supabase
            .from('kpi_definitions')
            .select('id, name, unit, sort, archived')
            .is('startup_id', null)
            .order('sort'),
        ),
      ]);
      return { templates, kpis };
    },
  });

export const useReminders = () =>
  useQuery({
    queryKey: ['admin-reminders'],
    queryFn: () =>
      run<ReminderRow[]>(
        supabase
          .from('panel_reminder_log')
          .select('id, created_at, email, kind, status, error')
          .order('created_at', { ascending: false })
          .limit(100),
      ),
  });

export const useAudit = (enabled: boolean) =>
  useQuery({
    queryKey: ['admin-audit'],
    enabled,
    queryFn: () =>
      run<AuditRow[]>(
        supabase
          .from('audit_log')
          .select('id, created_at, actor, table_name, action, columns')
          .order('id', { ascending: false })
          .limit(100),
      ),
  });

/** A write of Site yönetimi; refreshes the given queries afterwards. */
export function useAdminWrite<T>(
  write: (input: T) => PromiseLike<{ error: { message: string } | null }>,
  keys: string[],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: T) => {
      const { error } = await write(input);
      if (error) throw new Error(adminMessage(error.message));
    },
    onSettled: () => Promise.all(keys.map((k) => queryClient.invalidateQueries({ queryKey: [k] }))),
  });
}
