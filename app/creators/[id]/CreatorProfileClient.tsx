'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/firebase/auth';
import { fetchProductsByCreator } from '@/lib/firebase/db';
import { ProductCard, ProductModal } from '@/components/cards/ProductCard';
import { whatsappUrl, getInitials } from '@/lib/utils';
import type { Creator, Product } from '@/lib/types';

interface Props {
  creatorId:      string;
  initialCreator: Creator;
}

export default function CreatorProfileClient({ creatorId, initialCreator }: Props) {
  const { user } = useAuth();
  const [creator]       = useState<Creator>(initialCreator);
  const [products,      setProducts]      = useState<Product[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    fetchProductsByCreator(creatorId).then(setProducts).finally(() => setLoading(false));
  }, [creatorId]);

  const whatsappMsg = `Hi ${creator.name}, I found your profile on Handmade Royale and I'm interested in your work!`;
  const contactHref = creator.contact
    ? whatsappUrl(creator.contact, whatsappMsg)
    : creator.email
      ? `mailto:${creator.email}`
      : null;

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-14">

      {/* Back */}
      <Link href="/creators" className="inline-flex items-center gap-1 text-xs text-warm hover:text-espresso transition mb-10">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        All Creators
      </Link>

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row gap-10 items-start mb-14"
      >
        {/* Avatar */}
        <div className="relative w-36 h-36 md:w-48 md:h-48 flex-shrink-0 rounded-3xl overflow-hidden border border-warm/10 bg-parch shadow-lg">
          {creator.profileImage ? (
            <Image
              src={creator.profileImage}
              alt={creator.name}
              fill
              className="object-cover"
              sizes="192px"
              priority
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-serif text-5xl font-bold text-warm/40">{getInitials(creator.name)}</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1">
          <p className="section-label mb-1">Creator Profile</p>
          <h1 className="font-serif text-5xl font-bold text-espresso leading-tight">{creator.name}</h1>
          <p className="mt-4 text-warm leading-relaxed max-w-xl">{creator.bio}</p>

          {creator.customization && creator.customizationDetails && (
            <div className="mt-5 rounded-2xl border border-warm/10 bg-parch px-5 py-4 max-w-xl">
              <p className="text-xs font-semibold text-espresso mb-1">✦ Custom Orders Welcome</p>
              <p className="text-xs text-warm">{creator.customizationDetails}</p>
            </div>
          )}

          {/* Contact CTA */}
          <div className="mt-6 flex flex-wrap gap-3">
            {contactHref ? (
              user ? (
                <a
                  href={contactHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-espresso text-cream rounded-full px-6 py-3 text-sm font-medium hover:bg-terra transition-all"
                >
                  {creator.contact ? '💬 Message on WhatsApp' : '✉️ Send Email'}
                </a>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 bg-espresso text-cream rounded-full px-6 py-3 text-sm font-medium hover:bg-terra transition-all"
                >
                  Sign in to contact
                </Link>
              )
            ) : null}
          </div>
        </div>
      </motion.div>

      {/* Products */}
      <div>
        <p className="section-label mb-2">Portfolio</p>
        <div className="divider" />
        <h2 className="font-serif text-3xl font-semibold text-espresso mb-8">
          {creator.name.split(' ')[0]}&apos;s creations
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => <div key={i} className="skeleton rounded-2xl h-64" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-warm/10 bg-parch py-14 text-center">
            <p className="text-warm text-sm">This creator hasn&apos;t listed any products yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <ProductCard
                  product={product}
                  creator={creator}
                  isLoggedIn={!!user}
                  onClick={() => setActiveProduct(product)}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {activeProduct && (
        <ProductModal
          product={activeProduct}
          creator={creator}
          isLoggedIn={!!user}
          onClose={() => setActiveProduct(null)}
        />
      )}
    </div>
  );
}
