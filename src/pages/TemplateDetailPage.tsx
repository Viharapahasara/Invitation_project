/**
 * ============================================================================
 * PAGE: TEMPLATE PREVIEW & ORDER CHECKOUT
 * ============================================================================
 * Displays the live interactive HTML/CSS/JS template on the left and a
 * contiguous checkout + optional pre-fill customization studio on the right.
 * Submitting an order creates a Firestore document with `canAccess: false`.
 */

import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createInvitationOrder } from '../services/invitationService';
import { getTemplateById } from '../templates';
import { getDefaultDetails, getDefaultImages } from '../utils/templateRenderer';
import { BankTransferCard } from '../components/widgets/BankTransferCard';
import { ImageUploadField } from '../components/widgets/ImageUploadField';
import { TemplateFrame } from '../components/widgets/TemplateFrame';

interface TemplateDetailPageProps {
  templateId: string;
  onNavigate: (hashPath: string) => void;
}

export function TemplateDetailPage({ templateId, onNavigate }: TemplateDetailPageProps) {
  const template = getTemplateById(templateId);
  const { user, signIn, authLoading } = useAuth();

  const [details, setDetails] = useState<Record<string, string>>(() =>
    template ? getDefaultDetails(template) : {}
  );
  const [images, setImages] = useState<Record<string, string>>(() =>
    template ? getDefaultImages(template) : {}
  );
  const [activeTab, setActiveTab] = useState<'checkout' | 'customize'>('checkout');
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  if (!template) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#1C1917]">
          Template not found
        </h1>
        <p className="mt-2 text-sm text-[#6B635B]">
          The invitation design you requested is unavailable.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-6 rounded-md bg-[#9A6E2B] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          Back to Catalog
        </button>
      </div>
    );
  }

  function handleDetailChange(key: string, value: string) {
    setDetails((prev) => ({ ...prev, [key]: value }));
  }

  function handleImageChange(key: string, value: string) {
    setImages((prev) => ({ ...prev, [key]: value }));
  }

  async function handlePlaceOrder() {
    if (!template) return;
    setOrderError(null);
    setSubmitting(true);

    try {
      const activeUser = user || (await signIn());
      if (!activeUser) {
        setOrderError('Please sign in with Google to place your invitation order.');
        return;
      }

      const created = await createInvitationOrder(activeUser, template, details, images);
      onNavigate(`/dashboard?selected=${created.id}`);
    } catch (error) {
      setOrderError(
        error instanceof Error ? error.message : 'Unable to create order. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#6B635B] hover:text-[#1C1917] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Collection
      </button>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
        {/* Left: Live Sandboxed Template Preview */}
        <div className="lg:col-span-7">
          <TemplateFrame template={template} details={details} images={images} />
        </div>

        {/* Right: Checkout & Pre-Order Customization Module */}
        <div className="lg:col-span-5 border border-[var(--border-hairline)] bg-white p-6 space-y-6">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A6E2B]">
              {template.category}
            </span>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#1C1917]">
              {template.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6B635B]">
              {template.shortDescription}
            </p>
          </div>

          {/* Mode Tabs: Checkout Summary vs Try Customizing Before Order */}
          <div className="grid grid-cols-2 gap-1 rounded-md bg-[#F2ECE1] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('checkout')}
              className={`rounded py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'checkout'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-[#6B635B] hover:text-[#1C1917]'
              }`}
            >
              Order &amp; Bank Details
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('customize')}
              className={`rounded py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'customize'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-[#6B635B] hover:text-[#1C1917]'
              }`}
            >
              Fill Details &amp; Photos
            </button>
          </div>

          {activeTab === 'checkout' ? (
            <BankTransferCard templateTitle={template.title} price={template.price} />
          ) : (
            <div className="max-h-[420px] space-y-4 overflow-y-auto pr-1">
              {template.imageSlots.map((slot) => (
                <ImageUploadField
                  key={slot.key}
                  slot={slot}
                  value={images[slot.key] ?? slot.defaultUrl}
                  onChange={handleImageChange}
                />
              ))}

              {template.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-[#1C1917]">
                    {field.label}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      maxLength={field.maxLength ?? 320}
                      value={details[field.key] ?? ''}
                      onChange={(e) => handleDetailChange(field.key, e.target.value)}
                      className="mt-1.5 w-full border border-[var(--border-hairline)] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A6E2B] focus:outline-none"
                    />
                  ) : (
                    <input
                      type="text"
                      maxLength={field.maxLength ?? 140}
                      value={details[field.key] ?? ''}
                      onChange={(e) => handleDetailChange(field.key, e.target.value)}
                      className="mt-1.5 w-full border border-[var(--border-hairline)] bg-[#FAF7F2] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A6E2B] focus:outline-none"
                    />
                  )}
                  {field.hint && <p className="mt-1 text-[11px] text-[#6B635B]">{field.hint}</p>}
                </div>
              ))}
            </div>
          )}

          {orderError && (
            <p className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {orderError}
            </p>
          )}

          <button
            type="button"
            onClick={() => void handlePlaceOrder()}
            disabled={submitting || authLoading}
            className="w-full rounded-md bg-[#9A6E2B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7D571E] disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? 'Creating Order...'
              : user
                ? 'Confirm Order & Get Order Code'
                : 'Sign In & Confirm Order'}
          </button>
        </div>
      </div>
    </div>
  );
}
