/**
 * ============================================================================
 * APPLICATION ROOT & HASH ROUTER
 * ============================================================================
 * Routes between:
 * - `#/`                -> Storefront Catalog
 * - `#/template/:id`    -> Template Preview & Bank Transfer Checkout
 * - `#/dashboard`       -> User Panel ("My Invitations") & Editor
 * - `#/invite/:id`      -> Public Guest Invitation Viewer
 */

import { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/widgets/ErrorBoundary';
import { Navbar, type ActiveRoute } from './components/widgets/Navbar';
import { CatalogPage } from './pages/CatalogPage';
import { DashboardPage } from './pages/DashboardPage';
import { GuestInvitePage } from './pages/GuestInvitePage';
import { TemplateDetailPage } from './pages/TemplateDetailPage';

interface ParsedRoute {
  name: ActiveRoute;
  param?: string;
  selectedId?: string;
}

/**
 * Parses `window.location.hash` into a clean typed route object.
 */
function parseHashRoute(): ParsedRoute {
  const rawHash = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = rawHash.split('?');
  const params = new URLSearchParams(queryPart || '');

  if (pathPart.startsWith('/template/')) {
    return { name: 'detail', param: pathPart.replace('/template/', '') };
  }
  if (pathPart.startsWith('/invite/')) {
    return { name: 'invite', param: pathPart.replace('/invite/', '') };
  }
  if (pathPart.startsWith('/dashboard')) {
    return { name: 'dashboard', selectedId: params.get('selected') || undefined };
  }
  return { name: 'catalog' };
}

function AppRouter() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHashRoute());

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  function navigateTo(hashPath: string) {
    const normalized = hashPath.startsWith('/') ? hashPath : `/${hashPath}`;
    window.location.hash = `#${normalized}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Public guest invitation view renders full-screen without storefront chrome
  if (route.name === 'invite' && route.param) {
    return <GuestInvitePage invitationId={route.param} onNavigate={navigateTo} />;
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      <Navbar activeRoute={route.name} onNavigate={navigateTo} />

      <main>
        {route.name === 'catalog' && (
          <CatalogPage
            onSelectTemplate={(id) => navigateTo(`/template/${id}`)}
            onNavigate={navigateTo}
          />
        )}

        {route.name === 'detail' && route.param && (
          <TemplateDetailPage templateId={route.param} onNavigate={navigateTo} />
        )}

        {route.name === 'dashboard' && (
          <DashboardPage
            initialSelectedId={route.selectedId}
            onNavigate={navigateTo}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ErrorBoundary>
  );
}
