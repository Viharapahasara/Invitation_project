/**
 * ============================================================================
 * WIDGET: UNIVERSAL GUEST ACCEPT BAR & RSVP MODAL
 * ============================================================================
 * Rendered automatically on every public guest invitation page so individual
 * HTML/CSS/JS templates stay pure and never need their own RSVP code.
 *
 * Includes:
 * 1. A direct link back to our storefront Home Page (`#/`).
 * 2. A universal "Accept Invitation" button + modal saving RSVPs to Firestore.
 */

import { useState, type FormEvent } from 'react';
import { Check, Home, X } from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { submitInvitationRsvp } from '../../services/invitationService';

interface GuestAcceptBarProps {
  invitationId: string;
  invitationTitle: string;
  onGoHome: () => void;
}

const STORAGE_KEY_PREFIX = 'atelier_rsvp_accepted_';

export function GuestAcceptBar({
  invitationId,
  invitationTitle,
  onGoHome,
}: GuestAcceptBarProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(`${STORAGE_KEY_PREFIX}${invitationId}`));
    } catch {
      return false;
    }
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      await submitInvitationRsvp(invitationId, guestName, guestCount, message);
      setAccepted(true);
      try {
        localStorage.setItem(`${STORAGE_KEY_PREFIX}${invitationId}`, '1');
      } catch {
        // Ignore storage restrictions in private browsing
      }
      setModalOpen(false);
      setGuestName('');
      setGuestCount(1);
      setMessage('');
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Unable to submit your confirmation right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Slim Universal Bottom Bar (keeps height compact on mobile & desktop) */}
      <div className="sticky bottom-0 z-20 border-t border-[var(--border-hairline)] bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Home Page Link */}
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#6B635B] transition-colors hover:text-[#1C1917] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="h-3.5 w-3.5 text-[#9A6E2B]" />
            <span>{STORE_CONFIG.brandName} · Home</span>
          </button>

          {/* Universal Accept Action */}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              accepted
                ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'bg-[#9A6E2B] text-white hover:bg-[#7D571E]'
            }`}
          >
            {accepted && <Check className="h-3.5 w-3.5" />}
            {accepted ? 'Invitation Accepted' : 'Accept Invitation'}
          </button>
        </div>
      </div>

      {/* Universal RSVP / Accept Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rsvp-modal-title"
        >
          <div className="w-full max-w-md border border-[var(--border-hairline)] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <h2
                  id="rsvp-modal-title"
                  className="font-display text-2xl font-semibold text-[#1C1917]"
                >
                  Accept Invitation
                </h2>
                <p className="mt-0.5 text-xs text-[#6B635B]">{invitationTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close dialog"
                className="p-1 text-[#6B635B] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917]">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1.5 w-full border border-[var(--border-hairline)] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A6E2B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917]">
                  Number of Guests
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value) || 1)}
                  className="mt-1.5 w-full tabular-nums border border-[var(--border-hairline)] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A6E2B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917]">
                  Message or Wishes (Optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Leave a short note for the host"
                  className="mt-1.5 w-full border border-[var(--border-hairline)] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A6E2B] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {errorMsg}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-md border border-[var(--border-hairline)] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] hover:border-[#9A6E2B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-md bg-[#9A6E2B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#7D571E] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Confirming...' : 'Confirm Attendance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
