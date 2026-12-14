import { EmptyState, Skeleton, type SidebarSection } from '@topluluk/ui';
import { Bell, Building2, ClipboardList, LayoutTemplate, ScrollText, Users } from 'lucide-react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router';
import { PanelContext } from '../../auth/panel';
import { panelRoutes } from '../../routes/panelRoutes';
import { Frame, PanelShell, useGo } from '../../routes/Shell';
import { useStartup } from './api';
import { Girisimler } from './Girisimler';
import { Hatirlatmalar, IslemKaydi } from './Kayitlar';
import { Sablonlar } from './Sablonlar';
import { Uyeler } from './Uyeler';

const ICON = { size: 18, strokeWidth: 1.75 } as const;
const SITE_NAV = [
  { label: 'Girişimler', path: '/site/girisimler', icon: <Building2 {...ICON} /> },
  { label: 'Üyeler', path: '/site/uyeler', icon: <Users {...ICON} /> },
  { label: 'Şablonlar', path: '/site/sablonlar', icon: <LayoutTemplate {...ICON} /> },
  { label: 'Hatırlatmalar', path: '/site/hatirlatmalar', icon: <Bell {...ICON} /> },
  { label: 'İşlem kaydı', path: '/site/islem-kaydi', icon: <ScrollText {...ICON} /> },
] as const;

function useSiteSections(): SidebarSection[] {
  const { pathname } = useLocation();
  const go = useGo();
  return [
    {
      title: 'Site yönetimi',
      items: SITE_NAV.map(({ label, path, icon }) => ({
        label,
        href: path,
        icon,
        active: path === '/site/girisimler' ? pathname === path : pathname.startsWith(path),
        onClick: go(path),
      })),
    },
  ];
}

function SiteFrame() {
  return (
    <Frame
      sections={useSiteSections()}
      title={
        <span className="flex items-center gap-8 font-display text-h4 text-ink">
          <ClipboardList size={20} strokeWidth={1.75} aria-hidden="true" />
          Site yönetimi
        </span>
      }
    />
  );
}

/** An admin looks at one startup's panel with every write disabled. */
function ReadOnlyPanel() {
  const { id = '' } = useParams();
  const startup = useStartup(id);
  const sections = useSiteSections();
  if (startup.isPending)
    return (
      <div className="p-24">
        <Skeleton label="Girişim yükleniyor" lines={3} />
      </div>
    );
  if (startup.isError || !startup.data)
    return (
      <div className="p-24">
        <EmptyState title="Girişim bulunamadı">
          {startup.error?.message ?? 'Listeye dön.'}
        </EmptyState>
      </div>
    );
  return (
    <PanelContext.Provider
      value={{ startup: startup.data, readOnly: true, base: `/site/girisimler/${id}` }}
    >
      <Routes>
        <Route element={<PanelShell extraSections={sections} />}>
          {panelRoutes()}
          <Route path="*" element={<Navigate to={`/site/girisimler/${id}`} replace />} />
        </Route>
      </Routes>
    </PanelContext.Provider>
  );
}

/** Site yönetimi (task 6.8): what an admin sees in the panel app. */
export function SiteYonetimi() {
  return (
    <Routes>
      <Route path="site/girisimler/:id/*" element={<ReadOnlyPanel />} />
      <Route element={<SiteFrame />}>
        <Route path="site/girisimler" element={<Girisimler />} />
        <Route path="site/uyeler" element={<Uyeler />} />
        <Route path="site/sablonlar" element={<Sablonlar />} />
        <Route path="site/hatirlatmalar" element={<Hatirlatmalar />} />
        <Route path="site/islem-kaydi" element={<IslemKaydi />} />
      </Route>
      <Route path="*" element={<Navigate to="/site/girisimler" replace />} />
    </Routes>
  );
}
