/**
 * ============================================================================
 * WIDGET: TOP NAVIGATION BAR
 * ============================================================================
 * Follows a clean 3-zone layout:
 * 1. Brand wordmark
 * 2. Concise single-line navigation links
 * 3. Primary account action (Sign In / My Panel / Sign Out)
 */

import { STORE_CONFIG } from '../../config/storeConfig';
import { useAuth } from '../../context/AuthContext';

export type ActiveRoute = 'catalog' | 'detail' | 'dashboard' | 'invite';

interface NavbarProps {
  activeRoute: ActiveRoute;
  onNavigate: (hashPath: string) => void;
}

export function Navbar({ activeRoute, onNavigate }: NavbarProps) {
  const { user, authReady, authLoading, signIn, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[#FAF7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="font-display text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
        >
          {STORE_CONFIG.brandName}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B635B]">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917] ${
              activeRoute === 'catalog' || activeRoute === 'detail'
                ? 'text-[#1C1917] underline underline-offset-8 decoration-[#9A6E2B]'
                : ''
            }`}
          >
            Catalog
          </a>
          <a
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
              setTimeout(() => {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }, 60);
            }}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917]"
          >
            How It Works
          </a>
          <a
            href="#/dashboard"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/dashboard');
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917] ${
              activeRoute === 'dashboard'
                ? 'text-[#1C1917] underline underline-offset-8 decoration-[#9A6E2B]'
                : ''
            }`}
          >
            My Invitations
          </a>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          {!authReady ? (
            <span className="text-xs text-[#6B635B] whitespace-nowrap shrink-0">Loading...</span>
          ) : user ? (
            <button
              type="button"
              onClick={() => void signOut()}
              disabled={authLoading}
              className="rounded-md border border-[var(--border-hairline)] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#9A6E2B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signIn()}
              disabled={authLoading}
              className="rounded-md bg-[#9A6E2B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7D571E] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {authLoading ? 'Signing in...' : 'Sign In'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
