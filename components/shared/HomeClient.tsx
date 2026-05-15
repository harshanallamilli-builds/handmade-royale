'use client';
/**
 * HomeClient.tsx — all interactive "islands" on the home page.
 *
 * HYDRATION RULE: Never call Math.random() or Date.now() at render time.
 * All random values are set inside useEffect (runs only on the client,
 * after React has reconciled the server HTML).
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/firebase/auth';
import {
  fetchFeaturedProducts,
  fetchFeaturedCreators,
  fetchAllCreators,
} from '@/lib/firebase/db';
import { ProductCard, ProductModal } from '@/components/cards/ProductCard';
import { CreatorChip } from '@/components/cards/CreatorChip';
import { QUOTES, pickRandomQuote, getInitials } from '@/lib/utils';
import type { Creator, Product } from '@/lib/types';

// ── Quote Band ───────────────────────────────────────────────────
// Starts with an empty string (matches server HTML = no hydration mismatch).
// Picks a random quote after mount.
export function QuoteBand() {
  // Empty string on first render (server + client first paint)
  const [quote, setQuote] = useState('');

  useEffect(() => {
    // Only runs on the client, after hydration — safe to use Math.random()
    setQuote(pickRandomQuote());
  }, []);

  return (
    <div className="bg-espresso text-cream py-5 px-6 text-center min-h-[52px] flex items-center justify-center">
      {/* Reserve space so the layout doesn't jump when quote loads */}
      <p className="font-serif text-lg italic transition-opacity duration-300" style={{ opacity: quote ? 1 : 0 }}>
        {quote || QUOTES[0] /* fallback prevents layout shift */}
      </p>
    </div>
  );
}

// ── Mid-page quote ───────────────────────────────────────────────
export function QuoteSection() {
  const [quote, setQuote] = useState('');

  useEffect(() => {
    // Pick a different index so it's not the same as QuoteBand
    const idx = Math.floor(Math.random() * QUOTES.length);
    setQuote(QUOTES[idx]);
  }, []);

  return (
    <section className="max-w-3xl mx-auto px-6 py-10 text-center">
      <p
        className="font-serif text-3xl italic text-espresso/70 leading-relaxed transition-opacity duration-300"
        style={{ opacity: quote ? 1 : 0 }}
      >
        {quote || QUOTES[1]}
      </p>
    </section>
  );
}

// ── Hero CTA — changes based on auth state ───────────────────────
export function HeroAuthPanel() {
  const { user, userDoc, loading } = useAuth();

  if (loading) {
    return <div className="h-14 w-72 skeleton rounded-full" />;
  }

  if (!user) {
    return (
      <div className="flex flex-wrap gap-3">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 bg-espresso text-cream rounded-full px-7 py-3.5 text-sm font-medium hover:bg-terra hover:-translate-y-0.5 hover:shadow-lg transition-all"
        >
          Explore Creations
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
        <Link
          href="/creators"
          className="inline-flex items-center border border-espresso/20 text-espresso rounded-full px-6 py-3.5 text-sm font-medium hover:bg-espresso hover:text-cream transition-all"
        >
          Meet the Makers
        </Link>
      </div>
    );
  }

  const isCreator    = !!userDoc?.isCreator;
  const firstName    = user.displayName?.split(' ')[0] ?? 'there';
  const primaryHref  = isCreator ? '/dashboard' : '/explore';
  const primaryLabel = isCreator ? 'Open Dashboard' : 'Continue Exploring';
  const secondHref   = isCreator ? '/creators' : '/become-creator';
  const secondLabel  = isCreator ? 'View Makers' : 'Become a Creator';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-2 max-w-lg rounded-3xl border border-warm/10 bg-parch/90 p-6 shadow-sm"
    >
      <p className="section-label">Signed In Experience</p>
      <h2 className="font-serif mt-3 text-3xl font-semibold text-espresso">
        {isCreator ? `Welcome back, ${firstName}. Your studio is ready.` : `Welcome back, ${firstName}.`}
      </h2>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href={primaryHref} className="inline-flex items-center bg-espresso text-cream rounded-full px-6 py-2.5 text-sm font-medium hover:bg-terra transition-all">
          {primaryLabel}
        </Link>
        <Link href={secondHref} className="inline-flex items-center border border-espresso/20 text-espresso rounded-full px-5 py-2.5 text-sm font-medium hover:bg-espresso hover:text-cream transition-all">
          {secondLabel}
        </Link>
      </div>
    </motion.div>
  );
}

// ── Auth Prompt Band (guests only) ───────────────────────────────
// Suppressed during SSR via suppressHydrationWarning on the wrapper
// because showing/hiding based on auth state always differs server↔client.
export function AuthPromptBand() {
  const { user, loading } = useAuth();

  // Render a stable placeholder during SSR/first paint.
  // suppressHydrationWarning tells React to skip checking this subtree.
  return (
    <div suppressHydrationWarning>
      {!loading && !user && (
        <div className="bg-parch border-y border-warm/10 py-12 px-6 md:px-10">
          <div className="max-w-3xl mx-auto text-center">
            <p className="section-label mb-2">Join the Community</p>
            <div className="divider mx-auto" />
            <h2 className="font-serif text-3xl font-semibold text-espresso mb-3">
              Sign in to connect with creators
            </h2>
            <p className="text-warm mb-6 max-w-lg mx-auto text-sm">
              Create a free account or sign in to contact makers, save favourites, and keep your journey moving.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/signup" className="inline-flex items-center justify-center bg-espresso text-cream rounded-full px-7 py-3 text-sm font-medium hover:bg-terra transition-all">
                Create Free Account
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center border border-espresso/20 text-espresso rounded-full px-6 py-3 text-sm font-medium hover:bg-espresso hover:text-cream transition-all">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Featured Products ────────────────────────────────────────────
export function FeaturedProducts() {
  const { user } = useAuth();
  const [products,      setProducts]      = useState<Product[]>([]);
  const [creatorMap,    setCreatorMap]    = useState<Record<string, Creator>>({});
  const [loading,       setLoading]       = useState(true);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [prods, creators] = await Promise.all([
          fetchFeaturedProducts(6),
          fetchAllCreators(),
        ]);
        const map: Record<string, Creator> = {};
        creators.forEach(c => { map[c.id] = c; });
        setProducts(prods);
        setCreatorMap(map);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="skeleton rounded-2xl h-72" />)}
      </div>
    );
  }

  if (!products.length) {
    return (
      <p className="col-span-3 rounded-2xl border border-warm/10 bg-parch px-6 py-10 text-center text-sm text-warm">
        Featured products will appear here once creators publish them.
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <ProductCard
              product={product}
              creator={creatorMap[product.creatorId]}
              isLoggedIn={!!user}
              onClick={() => setActiveProduct(product)}
            />
          </motion.div>
        ))}
      </div>

      {activeProduct && (
        <ProductModal
          product={activeProduct}
          creator={creatorMap[activeProduct.creatorId]}
          isLoggedIn={!!user}
          onClose={() => setActiveProduct(null)}
        />
      )}
    </>
  );
}

// ── Featured Creators ────────────────────────────────────────────
export function FeaturedCreators() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    fetchFeaturedCreators(8).then(setCreators).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex gap-6 overflow-x-auto scroll-hide pb-2">
        {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton flex-shrink-0 w-36 h-28 rounded-2xl" />)}
      </div>
    );
  }

  if (!creators.length) {
    return (
      <p className="rounded-2xl border border-warm/10 bg-cream px-6 py-8 text-center text-sm text-warm">
        Featured creators will appear here once maker profiles are added.
      </p>
    );
  }

  return (
    <div className="flex overflow-x-auto scroll-hide gap-6 pb-2">
      {creators.map(c => <CreatorChip key={c.id} creator={c} />)}
    </div>
  );
}

// ── Become Creator CTA ───────────────────────────────────────────
export function CreatorCta() {
  const { user, userDoc } = useAuth();
  const isCreator = !!userDoc?.isCreator;

  const title = isCreator
    ? 'Your studio is ready for the next order'
    : user ? 'Ready to share your craft?' : 'Your craft deserves an audience';

  const body = isCreator
    ? 'Jump back into your dashboard to manage products and incoming buyer conversations.'
    : user
      ? 'Set up your maker profile and start presenting your work to customers who value handmade.'
      : 'Share your story, list your creations, and connect with customers who truly value the handmade.';

  const href  = isCreator ? '/dashboard' : '/become-creator';
  const label = isCreator ? 'Open Dashboard' : user ? 'Become a Creator' : 'Start Selling Today';

  return (
    <div suppressHydrationWarning>
      <p className="section-label mb-2">Join Us</p>
      <div className="divider" />
      <h2 className="font-serif text-4xl font-semibold text-espresso mb-4">{title}</h2>
      <p className="text-warm leading-relaxed mb-6 text-sm">{body}</p>
      <Link
        href={href}
        className="inline-flex items-center gap-2 bg-espresso text-cream rounded-full px-7 py-3.5 text-sm font-medium hover:bg-terra hover:-translate-y-0.5 hover:shadow-lg transition-all"
      >
        {label}
      </Link>
    </div>
  );
}
