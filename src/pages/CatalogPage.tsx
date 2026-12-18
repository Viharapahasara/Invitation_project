/**
 * ============================================================================
 * PAGE: STOREFRONT CATALOG
 * ============================================================================
 * Main landing and catalog page with 3 focused sections:
 * 1. Editorial Hero Showcase
 * 2. Category Filter Tabs & Template Grid
 * 3. Three-Step Order & Activation Guide ("How It Works")
 */

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  INVITATION_CATEGORIES,
  STORE_CONFIG,
  type CategoryFilter,
} from '../config/storeConfig';
import { getTemplatesByCategory } from '../templates';
import { TemplateCard } from '../components/widgets/TemplateCard';

interface CatalogPageProps {
  onSelectTemplate: (templateId: string) => void;
  onNavigate: (hashPath: string) => void;
}

export function CatalogPage({ onSelectTemplate, onNavigate }: CatalogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const visibleTemplates = getTemplatesByCategory(selectedCategory);

  return (
    <div>
      {/* Section 1: Editorial Hero */}
      <section className="border-b border-[var(--border-hairline)] bg-[#FAF7F2]">
        <div className="mx-auto grid max-w-6xl items-stretch gap-10 px-6 py-14 lg:grid-cols-12 lg:py-20">
          <div className="flex flex-col justify-center lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A6E2B]">
              {STORE_CONFIG.tagline}
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] text-[#1C1917] sm:text-5xl [text-wrap:balance]">
              Crafted digital invitations, tailored in any language.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[#6B635B]">
              Preview interactive HTML designs, customize names, venues, and photos in English,
              Sinhala, or Tamil, and share one elegant link with your guests.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="rounded-md bg-[#9A6E2B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7D571E] cursor-pointer whitespace-nowrap shrink-0"
              >
                Explore Collection
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/dashboard')}
                className="rounded-md border border-[var(--border-hairline)] bg-white px-6 py-3 text-sm font-semibold text-[#1C1917] transition-colors hover:border-[#9A6E2B] cursor-pointer whitespace-nowrap shrink-0"
              >
                My Invitations
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[16/9] w-full overflow-hidden border border-[var(--border-hairline)] bg-[#F2ECE1] lg:h-full">
              {!heroImgFailed ? (
                <img
                  src={STORE_CONFIG.heroImage}
                  alt="Luxury digital invitation suite"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
                  <Sparkles className="h-8 w-8 text-[#9A6E2B]" />
                  <p className="font-display text-2xl text-[#1C1917]">{STORE_CONFIG.brandName}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Category Tabs & Template Grid */}
      <section id="catalog-grid" className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col gap-6 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
              Invitation Collection
            </h2>
            <p className="mt-1 text-sm text-[#6B635B]">
              Select a design to inspect the live interactive preview and customize details.
            </p>
          </div>

          {/* Interactive Category Segmented Filter */}
          <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#F2ECE1] p-1">
            {INVITATION_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === category
                    ? 'bg-white text-[#1C1917] shadow-sm'
                    : 'text-[#6B635B] hover:text-[#1C1917]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={onSelectTemplate}
            />
          ))}
        </div>
      </section>

      {/* Section 3: How It Works */}
      <section
        id="how-it-works"
        className="border-t border-[var(--border-hairline)] bg-[#F2ECE1]/70"
      >
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
            From selection to shareable link
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <div className="border-t border-[var(--border-hairline)] pt-5">
              <h3 className="font-display text-xl font-semibold text-[#1C1917]">
                01. Preview &amp; Order
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B635B]">
                Choose your category, test the live interactive card, and place your order to
                receive a personal Order Code.
              </p>
            </div>
            <div className="border-t border-[var(--border-hairline)] pt-5">
              <h3 className="font-display text-xl font-semibold text-[#1C1917]">
                02. Bank Transfer &amp; Receipt
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B635B]">
                Complete a simple bank transfer using the displayed account details and send your
                receipt via WhatsApp for quick verification.
              </p>
            </div>
            <div className="border-t border-[var(--border-hairline)] pt-5">
              <h3 className="font-display text-xl font-semibold text-[#1C1917]">
                03. Customize &amp; Share
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B635B]">
                Edit event text and upload photos inside your dashboard, then copy your live
                invitation URL once activated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[#FAF7F2]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-[#6B635B] sm:flex-row sm:items-center">
          <span>
            &copy; {new Date().getFullYear()} {STORE_CONFIG.brandName}. All rights reserved.
          </span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="hover:text-[#1C1917] cursor-pointer"
            >
              My Invitations
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
