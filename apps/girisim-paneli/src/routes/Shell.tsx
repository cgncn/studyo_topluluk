import { Badge, Button, Logo, Sidebar, ThemeToggle, type SidebarSection } from '@topluluk/ui';
import { Flag, Home, LineChart, LogOut, Route as RouteIcon, Trophy } from 'lucide-react';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { showsStudioBadge } from '../auth/access';
import { usePanel } from '../auth/panel';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { supabase } from '../lib/supabase';

const ICON = { size: 18, strokeWidth: 1.75 } as const;

/** Panel screens of one startup; paths are relative to the panel's base. */
export const PANEL_NAV = [
  { label: 'Ana sayfa', path: '', icon: <Home {...ICON} /> },
  { label: 'Yol haritası', path: '/yol-haritasi', icon: <RouteIcon {...ICON} /> },
  { label: "KPI'lar", path: '/kpi', icon: <LineChart {...ICON} /> },
  { label: 'Başarılar', path: '/basarilar', icon: <Trophy {...ICON} /> },
  { label: 'Fırsatlar', path: '/firsatlar', icon: <Flag {...ICON} /> },
] as const;

export function useGo() {
  const navigate = useNavigate();
  return (href: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    void navigate(href);
  };
}

/** Frame shared by the startup panel and the site management area. */
export function Frame({
  sections,
  title,
  banner,
}: {
  sections: SidebarSection[];
  title: ReactNode;
  banner?: ReactNode;
}) {
  const { pathname } = useLocation();
  const [signingOut, setSigningOut] = useState(false);
  return (
    <div className="flex min-h-screen">
      <Sidebar
        sections={sections}
        label="Panel menüsü"
        header={
          <div className="px-8 pt-8">
            <Logo size={28} />
          </div>
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-[64px] flex-wrap items-center justify-between gap-16 border-b border-line px-24">
          <div className="flex min-w-0 items-center gap-12">{title}</div>
          <div className="flex items-center gap-16">
            <ThemeToggle />
            <Button
              variant="tertiary"
              loading={signingOut}
              icon={<LogOut size={18} strokeWidth={1.75} aria-hidden="true" />}
              onClick={() => {
                setSigningOut(true);
                void supabase.auth.signOut();
              }}
            >
              Çıkış
            </Button>
          </div>
        </header>
        {banner}
        <main className="min-w-0 flex-1 p-24">
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export function PanelShell({ extraSections = [] }: { extraSections?: SidebarSection[] }) {
  const { startup, readOnly, base } = usePanel();
  const { pathname } = useLocation();
  const go = useGo();
  const sections: SidebarSection[] = [
    ...extraSections,
    {
      title: readOnly ? startup.name : 'Girişimin',
      items: PANEL_NAV.map(({ label, path, icon }) => {
        const href = `${base}${path}` || '/';
        return {
          label,
          href,
          icon,
          active: path === '' ? pathname === href : pathname.startsWith(href),
          onClick: go(href),
        };
      }),
    },
  ];
  return (
    <Frame
      sections={sections}
      title={
        <>
          <span className="truncate font-display text-h4 text-ink">{startup.name}</span>
          {showsStudioBadge(startup) && <Badge tone="success">Stüdyo üyesi</Badge>}
        </>
      }
      banner={
        readOnly ? (
          <div
            role="status"
            className="border-b border-line bg-surface-tint px-24 py-12 text-body-s text-ink"
          >
            Salt okunur görüntüleme: bu girişimin paneline yönetici olarak bakıyorsun. Kaydetme ve
            değiştirme kapalı.
          </div>
        ) : undefined
      }
    />
  );
}
