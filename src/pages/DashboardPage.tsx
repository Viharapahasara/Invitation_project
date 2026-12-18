/**
 * ============================================================================
 * PAGE: USER PANEL & INVITATION STUDIO ("My Invitations")
 * ============================================================================
 * Authenticated workspace where customers:
 * 1. View all ordered invitations and live `canAccess` status from Firestore.
 * 2. Access their Order Code, Bank Account details, and WhatsApp Receipt link
 *    while `canAccess` is `false`.
 * 3. Edit placeholder text (in any language) and upload/replace photos.
 * 4. Copy or open their public shareable invitation URL once `canAccess` is `true`.
 */

import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Clock, Copy, ExternalLink, Lock, Save, Users } from 'lucide-react';
import { formatPrice } from '../config/storeConfig';
import { useAuth } from '../context/AuthContext';
import {
  buildShareableInviteUrl,
  subscribeInvitationRsvps,
  subscribeUserInvitations,
  updateInvitationContent,
} from '../services/invitationService';
import { getTemplateById } from '../templates';
import type { InvitationRsvp, PurchasedInvitation } from '../types/invitation';
import { BankTransferCard } from '../components/widgets/BankTransferCard';
import { ImageUploadField } from '../components/widgets/ImageUploadField';
import { TemplateFrame } from '../components/widgets/TemplateFrame';

interface DashboardPageProps {
  initialSelectedId?: string;
  onNavigate: (hashPath: string) => void;
}

export function DashboardPage({ initialSelectedId, onNavigate }: DashboardPageProps) {
  const { user, authReady, authLoading, signIn } = useAuth();

  const [invitations, setInvitations] = useState<PurchasedInvitation[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId || null);

  // Local draft state for the active invitation editor
  const [draftDetails, setDraftDetails] = useState<Record<string, string>>({});
  const [draftImages, setDraftImages] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [rsvps, setRsvps] = useState<InvitationRsvp[]>([]);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  // Subscribe to the signed-in user's invitations in real time
  useEffect(() => {
    if (!authReady || !user) {
      setInvitations([]);
      return;
    }

    setLoadingList(true);
    setListError(null);

    const unsubscribe = subscribeUserInvitations(
      user.uid,
      (items) => {
        setInvitations(items);
        setLoadingList(false);
        setSelectedId((prev) => {
          if (initialSelectedId && items.some((i) => i.id === initialSelectedId)) {
            return initialSelectedId;
          }
          if (prev && items.some((i) => i.id === prev)) {
            return prev;
          }
          return items[0]?.id ?? null;
        });
      },
      (err) => {
        setListError(err.message);
        setLoadingList(false);
      }
    );

    return unsubscribe;
  }, [authReady, user, initialSelectedId]);

  const activeInvitation = invitations.find((item) => item.id === selectedId) || null;
  const activeTemplate = activeInvitation ? getTemplateById(activeInvitation.templateId) : undefined;

  // Sync draft editor whenever the selected invitation document changes
  useEffect(() => {
    if (activeInvitation) {
      setDraftDetails(activeInvitation.details || {});
      setDraftImages(activeInvitation.images || {});
      setSaveMessage(null);
    }
  }, [activeInvitation?.id]);

  // Subscribe to guest Accept / RSVP responses when the active invitation is unlocked
  const activeInvId = activeInvitation?.id;
  const activeCanAccess = Boolean(activeInvitation?.canAccess);
  useEffect(() => {
    if (!authReady || !user || !activeInvId || !activeCanAccess) {
      setRsvps([]);
      setRsvpError(null);
      return;
    }

    setRsvpError(null);
    const unsubscribe = subscribeInvitationRsvps(
      activeInvId,
      (items) => setRsvps(items),
      (err) => setRsvpError(err.message)
    );
    return unsubscribe;
  }, [authReady, user, activeInvId, activeCanAccess]);

  async function handleSaveEdits() {
    if (!activeInvitation) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      await updateInvitationContent(activeInvitation.id, draftDetails, draftImages);
      setSaveMessage('Changes saved to your invitation.');
    } catch (error) {
      setSaveMessage(
        error instanceof Error ? error.message : 'Unable to save changes right now.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyShareUrl(invitationId: string) {
    try {
      await navigator.clipboard.writeText(buildShareableInviteUrl(invitationId));
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard failure silently
    }
  }

  if (!authReady) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-20 text-center text-sm text-[#6B635B]">
        Checking account session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20">
        <div className="border border-[var(--border-hairline)] bg-white p-10 text-center">
          <h1 className="font-display text-3xl font-semibold text-[#1C1917]">
            Your Invitation Panel
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#6B635B]">
            Sign in with your Google account to view your ordered invitations, submit WhatsApp
            payment receipts, customize details, and manage your live guest links.
          </p>
          <button
            type="button"
            onClick={() => void signIn()}
            disabled={authLoading}
            className="mt-6 rounded-md bg-[#9A6E2B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7D571E] cursor-pointer"
          >
            {authLoading ? 'Signing in...' : 'Sign In with Google'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1C1917]">
            My Invitations
          </h1>
          <p className="mt-1 text-sm text-[#6B635B]">
            Signed in as {user.displayName || user.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="rounded-md border border-[var(--border-hairline)] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] hover:border-[#9A6E2B] cursor-pointer whitespace-nowrap shrink-0"
        >
          Browse More Templates
        </button>
      </div>

      {listError && (
        <div className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {listError}
        </div>
      )}

      {loadingList ? (
        <div className="py-16 text-center text-sm text-[#6B635B]">
          Loading your invitations...
        </div>
      ) : invitations.length === 0 ? (
        <div className="mt-8 border border-[var(--border-hairline)] bg-white p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            No invitations ordered yet
          </h2>
          <p className="mt-2 text-sm text-[#6B635B]">
            Pick a template from the catalog to preview it and create your first invitation order.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-6 rounded-md bg-[#9A6E2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7D571E] cursor-pointer"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Purchased Invitation List */}
          <aside className="space-y-3 lg:col-span-4">
            {invitations.map((item) => {
              const isSelected = item.id === activeInvitation?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full border p-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#9A6E2B] bg-white shadow-sm'
                      : 'border-[var(--border-hairline)] bg-[#FAF7F2] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums text-xs font-semibold text-[#6B635B]">
                      {item.orderCode}
                    </span>
                    <span className="tabular-nums text-xs font-semibold text-[#1C1917]">
                      {formatPrice(item.price)}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-[#1C1917]">
                    {item.templateTitle}
                  </h2>
                  <div className="mt-3 flex items-center gap-1.5 text-xs font-medium">
                    {item.canAccess ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                        <span className="text-emerald-800">Active &amp; Shareable</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5 text-[#9A6E2B]" />
                        <span className="text-[#7D571E]">Pending Verification</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Right Column: Active Invitation Status, Share Link & Customization */}
          {activeInvitation && activeTemplate && (
            <div className="space-y-8 lg:col-span-8">
              {/* Access Status & Shareable URL Card */}
              {activeInvitation.canAccess ? (
                <div className="border border-emerald-200 bg-white p-6 space-y-4">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                      Invitation Active
                    </h2>
                  </div>
                  <p className="text-sm text-[#6B635B]">
                    Your payment is verified (`canAccess: true`). Copy your invitation URL below to
                    share with guests, or update details anytime.
                  </p>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      readOnly
                      value={buildShareableInviteUrl(activeInvitation.id)}
                      className="flex-1 border border-[var(--border-hairline)] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1917]"
                    />
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleCopyShareUrl(activeInvitation.id)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] hover:border-[#9A6E2B] cursor-pointer whitespace-nowrap"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Copy Link
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/invite/${activeInvitation.id}`)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#9A6E2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7D571E] cursor-pointer whitespace-nowrap"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open Live Invite
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border border-[var(--border-hairline)] bg-white p-6 space-y-5">
                  <div className="flex items-center gap-2 text-[#7D571E]">
                    <Lock className="h-5 w-5 text-[#9A6E2B]" />
                    <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                      Awaiting Payment Verification
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-[#6B635B]">
                    Your public invitation URL is locked until payment is verified. Please transfer
                    the amount below and send your receipt via WhatsApp. You can prepare and save
                    your custom text and photos below while waiting.
                  </p>
                  <BankTransferCard
                    templateTitle={activeInvitation.templateTitle}
                    price={activeInvitation.price}
                    orderCode={activeInvitation.orderCode}
                  />
                </div>
              )}

              {/* Customization Form + Live Preview */}
              <div className="border border-[var(--border-hairline)] bg-white p-6 space-y-6">
                <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                      Customize Details &amp; Photos
                    </h3>
                    <p className="text-xs text-[#6B635B]">
                      All text fields support English, Sinhala, Tamil, and other Unicode languages.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSaveEdits()}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-md bg-[#9A6E2B] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#7D571E] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>

                {saveMessage && (
                  <p className="border border-[var(--border-hairline)] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#1C1917]">
                    {saveMessage}
                  </p>
                )}

                <div className="grid gap-6 md:grid-cols-2">
                  {/* Left: Fields & Image Uploaders */}
                  <div className="space-y-4">
                    {activeTemplate.imageSlots.map((slot) => (
                      <ImageUploadField
                        key={slot.key}
                        slot={slot}
                        value={draftImages[slot.key] ?? slot.defaultUrl}
                        onChange={(k, v) => setDraftImages((prev) => ({ ...prev, [k]: v }))}
                      />
                    ))}

                    {activeTemplate.fields.map((field) => (
                      <div key={field.key}>
                        <label className="block text-xs font-semibold text-[#1C1917]">
                          {field.label}
                        </label>
                        {field.type === 'textarea' ? (
                          <textarea
                            rows={3}
                            maxLength={field.maxLength ?? 320}
                            value={draftDetails[field.key] ?? ''}
                            onChange={(e) =>
                              setDraftDetails((prev) => ({
                                ...prev,
                                [field.key]: e.target.value,
                              }))
                            }
                            className="mt-1.5 w-full border border-[var(--border-hairline)] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A6E2B] focus:outline-none"
                          />
                        ) : (
                          <input
                            type="text"
                            maxLength={field.maxLength ?? 140}
                            value={draftDetails[field.key] ?? ''}
                            onChange={(e) =>
                              setDraftDetails((prev) => ({
                                ...prev,
                                [field.key]: e.target.value,
                              }))
                            }
                            className="mt-1.5 w-full border border-[var(--border-hairline)] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A6E2B] focus:outline-none"
                          />
                        )}
                        {field.hint && (
                          <p className="mt-1 text-[11px] text-[#6B635B]">{field.hint}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Right: Real-Time Preview */}
                  <div>
                    <TemplateFrame
                      template={activeTemplate}
                      details={draftDetails}
                      images={draftImages}
                    />
                  </div>
                </div>
              </div>

              {/* Universal Guest Acceptances (RSVPs) Section */}
              {activeInvitation.canAccess && (
                <div className="border border-[var(--border-hairline)] bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-[#9A6E2B]" />
                      <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                        Guest Acceptances
                      </h3>
                    </div>
                    <span className="tabular-nums text-xs font-semibold text-[#6B635B]">
                      {rsvps.length} responses ·{' '}
                      {rsvps.reduce((sum, item) => sum + item.guestCount, 0)} total guests
                    </span>
                  </div>

                  {rsvpError ? (
                    <p className="text-xs text-[#6B635B]">
                      Publish the updated `firestore.rules` (with the `rsvps` subcollection rule)
                      to view guest RSVP confirmations here.
                    </p>
                  ) : rsvps.length === 0 ? (
                    <p className="text-sm text-[#6B635B]">
                      No guests have confirmed yet. Guests will see an &ldquo;Accept
                      Invitation&rdquo; button on your live invitation link.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--border-hairline)]">
                      {rsvps.map((rsvp) => (
                        <div
                          key={rsvp.id}
                          className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#1C1917]">
                              {rsvp.guestName}
                            </p>
                            {rsvp.message && (
                              <p className="mt-0.5 text-xs text-[#6B635B]">{rsvp.message}</p>
                            )}
                          </div>
                          <span className="tabular-nums text-xs font-medium text-[#9A6E2B] whitespace-nowrap">
                            {rsvp.guestCount} {rsvp.guestCount === 1 ? 'guest' : 'guests'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
