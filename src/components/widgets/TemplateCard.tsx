/**
 * ============================================================================
 * WIDGET: TEMPLATE CATALOG CARD
 * ============================================================================
 * Displays one invitation template in the marketplace grid with consistent
 * 4:3 photography, unboxed category label, tabular price, and preview action.
 */

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { formatPrice } from '../../config/storeConfig';
import type { InvitationTemplate } from '../../types/invitation';

interface TemplateCardProps {
  template: InvitationTemplate;
  onSelect: (templateId: string) => void;
}

export function TemplateCard({ template, onSelect }: TemplateCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article
      onClick={() => onSelect(template.id)}
      className="group cursor-pointer border border-[var(--border-hairline)] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      {/* 4:3 Preview Image with Resilient Fallback */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE1]">
        {!imgFailed ? (
          <img
            src={template.previewImage}
            alt={template.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F2ECE1] to-[#E6DEC8] p-6 text-center text-[#6B635B]">
            <Sparkles className="h-6 w-6 text-[#9A6E2B]" />
            <span className="font-display text-lg text-[#1C1917]">{template.title}</span>
          </div>
        )}
      </div>

      {/* Card Metadata & Price */}
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B635B]">
            {template.category}
          </span>
          <span className="tabular-nums text-sm font-semibold text-[#1C1917]">
            {formatPrice(template.price)}
          </span>
        </div>

        <h3 className="mt-2 font-display text-xl font-semibold text-[#1C1917]">
          {template.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#6B635B]">
          {template.shortDescription}
        </p>

        <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between">
          <span className="text-xs font-medium text-[#9A6E2B] group-hover:text-[#7D571E]">
            Preview &amp; Order
          </span>
          <span aria-hidden="true" className="text-xs text-[#9A6E2B]">
            &rarr;
          </span>
        </div>
      </div>
    </article>
  );
}
