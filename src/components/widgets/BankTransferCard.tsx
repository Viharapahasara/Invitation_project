/**
 * ============================================================================
 * WIDGET: BANK TRANSFER & WHATSAPP RECEIPT CARD
 * ============================================================================
 * Displays the invitation price, bank account transfer details from
 * `storeConfig.ts`, one-click copy, and the WhatsApp receipt link.
 */

import { useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import {
  buildWhatsAppReceiptUrl,
  formatPrice,
  STORE_CONFIG,
} from '../../config/storeConfig';

interface BankTransferCardProps {
  templateTitle: string;
  price: number;
  /** Provided once an order exists in Firestore so the WhatsApp text includes it */
  orderCode?: string;
}

export function BankTransferCard({
  templateTitle,
  price,
  orderCode,
}: BankTransferCardProps) {
  const [copiedField, setCopiedField] = useState<'account' | 'order' | null>(null);
  const { bankAccount } = STORE_CONFIG;

  async function copyText(text: string, field: 'account' | 'order') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard API fallback ignored silently
    }
  }

  const whatsAppUrl = buildWhatsAppReceiptUrl(
    orderCode || 'NEW-ORDER',
    templateTitle,
    price
  );

  return (
    <div className="border border-[var(--border-hairline)] bg-[#F2ECE1] p-5 space-y-4">
      <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-3">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B635B]">
          Bank Transfer Payment
        </span>
        <span className="tabular-nums font-display text-2xl font-semibold text-[#1C1917]">
          {formatPrice(price)}
        </span>
      </div>

      {orderCode && (
        <div className="flex items-center justify-between bg-white px-3.5 py-2.5 border border-[var(--border-hairline)]">
          <div>
            <span className="block text-[11px] uppercase tracking-[0.1em] text-[#6B635B]">
              Your Order Code
            </span>
            <strong className="tabular-nums text-sm font-semibold text-[#1C1917]">
              {orderCode}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => void copyText(orderCode, 'order')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A6E2B] hover:text-[#7D571E] cursor-pointer"
          >
            {copiedField === 'order' ? (
              <>
                <Check className="h-3.5 w-3.5" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy
              </>
            )}
          </button>
        </div>
      )}

      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-[#6B635B]">Bank</dt>
          <dd className="font-medium text-[#1C1917] text-right">{bankAccount.bankName}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#6B635B]">Account Name</dt>
          <dd className="font-medium text-[#1C1917] text-right">{bankAccount.accountName}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#6B635B]">Account No.</dt>
          <dd className="flex items-center gap-2 font-semibold tabular-nums text-[#1C1917]">
            <span>{bankAccount.accountNumber}</span>
            <button
              type="button"
              onClick={() => void copyText(bankAccount.accountNumber, 'account')}
              aria-label="Copy bank account number"
              className="text-[#9A6E2B] hover:text-[#7D571E] cursor-pointer"
            >
              {copiedField === 'account' ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[#6B635B]">Branch</dt>
          <dd className="font-medium text-[#1C1917] text-right">{bankAccount.branch}</dd>
        </div>
      </dl>

      <p className="text-xs leading-relaxed text-[#6B635B]">
        Transfer the amount above and send your payment receipt via WhatsApp. Once verified, we
        activate your invitation in Firebase so your live URL becomes shareable.
      </p>

      {orderCode && (
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#1C1917] bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-white"
        >
          <MessageCircle className="h-4 w-4 text-[#9A6E2B]" />
          Send Receipt on WhatsApp
        </a>
      )}
    </div>
  );
}
