import type { Metadata } from 'next';
import {
  HeroAuthPanel,
  QuoteBand,
  QuoteSection,
  FeaturedProducts,
  FeaturedCreators,
  AuthPromptBand,
  CreatorCta,
} from '@/components/shared/HomeClient';

export const metadata: Metadata = {
  title:       'Handmade Royale — Curated Handmade Marketplace',
  description: 'Discover authentic makers, own something truly one-of-a-kind, and support the art of handmade.',
};

export default function HomePage() {
  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 pt-20 pb-16">
        <p className="section-label mb-2">Welcome</p>
        <div className="divider" />
        <h1 className="font-serif text-5xl md:text-7xl font-bold text-espresso leading-[1.1] max-w-2xl">
          Where craft<br />meets soul.
        </h1>
        <p className="mt-5 text-warm max-w-lg leading-relaxed">
          A curated marketplace for independent makers. Every piece carries the fingerprint
          of someone who cared enough to make it by hand.
        </p>
        <div className="mt-8">
          {/* Client island — shows different CTA for guests vs logged-in users */}
          <HeroAuthPanel />
        </div>
      </section>

      {/* ── Quote strip ───────────────────────────────────────── */}
      <QuoteBand />

      {/* ── Featured Products ──────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 py-16">
        <p className="section-label mb-2">Featured</p>
        <div className="divider" />
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-serif text-4xl font-semibold text-espresso">
            Pieces worth owning
          </h2>
          <a href="/explore" className="text-sm text-warm hover:text-espresso transition hidden md:block">
            See all →
          </a>
        </div>
        <FeaturedProducts />
      </section>

      {/* ── Featured Creators ─────────────────────────────────── */}
      <section className="bg-parch border-y border-warm/10 py-16 px-6 md:px-10">
        <div className="max-w-6xl mx-auto">
          <p className="section-label mb-2">The Makers</p>
          <div className="divider" />
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-serif text-4xl font-semibold text-espresso">
              Meet the creators
            </h2>
            <a href="/creators" className="text-sm text-warm hover:text-espresso transition hidden md:block">
              View all →
            </a>
          </div>
          <FeaturedCreators />
        </div>
      </section>

      {/* ── Mid-page quote ────────────────────────────────────── */}
      <QuoteSection />

      {/* ── Auth prompt (guests only) ─────────────────────────── */}
      <AuthPromptBand />

      {/* ── Become a Creator CTA ──────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <CreatorCta />
          {/* Static decorative side */}
          <div className="hidden md:grid grid-cols-2 gap-4">
            {[
              { emoji: '🪡', label: 'Textiles & Weaving' },
              { emoji: '🏺', label: 'Ceramics & Clay' },
              { emoji: '💍', label: 'Jewellery & Metalwork' },
              { emoji: '🖼️', label: 'Art & Illustration' },
            ].map(item => (
              <div key={item.label} className="rounded-2xl bg-parch border border-warm/10 p-6 text-center">
                <p className="text-3xl mb-2">{item.emoji}</p>
                <p className="text-xs font-medium text-espresso">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
