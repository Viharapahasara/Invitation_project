/**
 * ============================================================================
 * PAGE: PUBLIC GUEST INVITATION VIEWER
 * ============================================================================
 * Standalone route (`/#/invite/:invitationId`) opened by event guests.
 * Checks Firestore `canAccess`:
 * - If `true`, renders the compiled HTML/CSS/JS invitation alongside the
 *   universal GuestAcceptBar (Accept Invitation modal + Home Page link).
 * - If `false` (or access denied), displays a clean Pending Activation notice.
 */

import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { fetchPublicInvitation } from '../services/invitationService';
import { getTemplateById } from '../templates';
import type { PurchasedInvitation } from '../types/invitation';
import { GuestAcceptBar } from '../components/widgets/GuestAcceptBar';
import { TemplateFrame } from '../components/widgets/TemplateFrame';

interface GuestInvitePageProps {
  invitationId: string;
  onNavigate: (hashPath: string) => void;
}

export function GuestInvitePage({ invitationId, onNavigate }: GuestInvitePageProps) {
  const [state, setState] = useState<
    | { status: 'loading' }
    | { status: 'active'; invitation: PurchasedInvitation }
    | { status: 'locked' }
    | { status: 'not_found' }
  >({ status: 'loading' });

  useEffect(() => {
    let active = true;

    async function load() {
      const result = await fetchPublicInvitation(invitationId);
      if (!active) return;
      setState(result);
    }

    void load();
    return () => {
      active = false;
    };
  }, [invitationId]);

  if (state.status === 'loading') {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6 text-sm text-[#6B635B]">
        Loading invitation...
      </div>
    );
  }

  if (state.status === 'active') {
    const template = getTemplateById(state.invitation.templateId);
    if (!template) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6 text-sm text-[#6B635B]">
          Invitation template could not be found.
        </div>
      );
    }

    return (
      <div className="flex h-screen flex-col bg-[#FAF7F2]">
        <div className="min-h-0 flex-1">
          <TemplateFrame
            template={template}
            details={state.invitation.details}
            images={state.invitation.images}
            fullscreen
          />
        </div>
        <GuestAcceptBar
          invitationId={state.invitation.id}
          invitationTitle={state.invitation.templateTitle}
          onGoHome={() => onNavigate('/')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
      <div className="max-w-md w-full border border-[var(--border-hairline)] bg-white p-10 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--border-hairline)] bg-[#F2ECE1]">
          <Lock className="h-5 w-5 text-[#9A6E2B]" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[#1C1917]">
          {state.status === 'not_found'
            ? 'Invitation Not Found'
            : 'Invitation Pending Activation'}
        </h1>
        <p className="text-sm leading-relaxed text-[#6B635B]">
          {state.status === 'not_found'
            ? 'This invitation link may have been mistyped or removed.'
            : 'This digital invitation has been created and is awaiting activation by the host.'}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-2 rounded-md border border-[var(--border-hairline)] bg-[#FAF7F2] px-5 py-2.5 text-xs font-semibold text-[#1C1917] hover:border-[#9A6E2B] cursor-pointer"
        >
          Visit {STORE_CONFIG.brandName}
        </button>
      </div>
    </div>
  );
}
