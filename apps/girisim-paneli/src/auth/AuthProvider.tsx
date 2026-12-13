import type { Session } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { aalOf, accessFor, type Access, type ProfileAccess, type Startup } from './access';

export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | {
      status: 'ready';
      email: string | undefined;
      userId: string;
      aal: string | null;
      access: Access;
    };

const AuthContext = createContext<AuthState>({ status: 'loading' });
export const useAuth = (): AuthState => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) queryClient.clear();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const userId = session?.user.id;
  const access = useQuery({
    queryKey: ['access', userId],
    enabled: Boolean(userId),
    // Checked again on every focus, so a closed panel shuts on the next request.
    refetchOnWindowFocus: true,
    queryFn: async (): Promise<Access> => {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role, startup_id, suspended_at')
        .eq('id', userId!)
        .maybeSingle();
      if (error) throw error;
      let startup: Startup | null = null;
      const p = profile as ProfileAccess | null;
      if (p?.role === 'startup' && p.startup_id) {
        const { data, error: startupError } = await supabase
          .from('startups')
          .select('id, name, sector, membership, panel_enabled')
          .eq('id', p.startup_id)
          .maybeSingle();
        if (startupError) throw startupError;
        startup = data as Startup | null;
      }
      return accessFor(p, startup);
    },
  });

  const state = useMemo<AuthState>(() => {
    if (session === undefined) return { status: 'loading' };
    if (!session) return { status: 'signed-out' };
    if (access.isPending) return { status: 'loading' };
    return {
      status: 'ready',
      email: session.user.email,
      userId: session.user.id,
      aal: aalOf(session.access_token),
      // A failed read is treated as "no access": nothing opens by accident.
      access: access.isError ? { kind: 'no-access', reason: 'not-invited' } : access.data!,
    };
  }, [session, access.isPending, access.isError, access.data]);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
