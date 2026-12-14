import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Skeleton } from '@topluluk/ui';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import { PanelContext } from './auth/panel';
import { SiteYonetimi } from './features/site-yonetimi/SiteYonetimi';
import { ErisimYok } from './routes/ErisimYok';
import { Giris } from './routes/Giris';
import { panelRoutes } from './routes/panelRoutes';
import { PanelShell } from './routes/Shell';
import { Styleguide } from './routes/Styleguide';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

function Loading() {
  return (
    <div className="p-24">
      <Skeleton label="Yükleniyor" lines={3} />
    </div>
  );
}

/** Signed out -> /giris; no access -> a page without data; startup -> panel; admin -> site area. */
function Gate() {
  const auth = useAuth();
  if (auth.status === 'loading') return <Loading />;
  if (auth.status === 'signed-out') return <Navigate to="/giris" replace />;
  const { access } = auth;
  if (access.kind === 'no-access') return <ErisimYok email={auth.email} reason={access.reason} />;
  if (access.kind === 'admin') return <SiteYonetimi />;
  return (
    <PanelContext.Provider value={{ startup: access.startup, readOnly: false, base: '' }}>
      <Routes>
        <Route element={<PanelShell />}>
          {panelRoutes()}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </PanelContext.Provider>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/giris" element={<Giris />} />
            <Route path="/styleguide" element={<Styleguide />} />
            <Route path="/*" element={<Gate />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
