'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { formatPrice, whatsappUrl, truncate } from '@/lib/utils';
import type { Creator, Product } from '@/lib/types';

// ── ProductCard ──────────────────────────────────────────────────

interface ProductCardProps {
  product:    Product;
  creator?:   Creator;
  isLoggedIn: boolean;
  onClick:    () => void;
}

export function ProductCard({ product, creator, isLoggedIn, onClick }: ProductCardProps) {
  const cover = product.images?.[0] ?? '';

  return (
    <article
      onClick={onClick}
      className="group cursor-pointer rounded-2xl overflow-hidden border border-warm/10 bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-parch overflow-hidden">
        {cover ? (
          <Image
            src={cover}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl opacity-20">🧵</span>
          </div>
        )}

        {product.acceptCustom && (
          <span className="absolute top-3 left-3 rounded-full bg-espresso/80 px-2.5 py-1 text-[10px] font-medium text-cream backdrop-blur-sm">
            Custom Orders
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <p className="text-[10px] uppercase tracking-widest text-warm mb-1">
          {product.category ?? 'Handmade'}
        </p>
        <h3 className="font-serif text-lg font-semibold text-espresso leading-tight">
          {truncate(product.name, 50)}
        </h3>
        <p className="mt-1 text-xs text-warm leading-relaxed line-clamp-2">
          {product.description}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <span className="font-serif text-lg font-bold text-espresso">
            {formatPrice(product.price)}
          </span>
          {creator && (
            <Link
              href={`/creators/${creator.id}`}
              onClick={e => e.stopPropagation()}
              className="text-xs text-warm hover:text-espresso transition"
            >
              by {creator.name}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

// ── ProductModal ─────────────────────────────────────────────────

interface ProductModalProps {
  product:    Product;
  creator?:   Creator;
  isLoggedIn: boolean;
  onClose:    () => void;
}

export function ProductModal({ product, creator, isLoggedIn, onClose }: ProductModalProps) {
  const [activeImg, setActiveImg] = useState(0);
  const images = product.images ?? [];

  function handleBackdropClick(e: React.MouseEvent) {
    if (e.target === e.currentTarget) onClose();
  }

  const whatsappMsg = `Hi ${creator?.name ?? 'there'}, I'm interested in "${product.name}" (₹${product.price}). Is it available?`;
  const contactUrl  = creator?.contact
    ? whatsappUrl(creator.contact, whatsappMsg)
    : `mailto:${creator?.email ?? ''}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-espresso/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={handleBackdropClick}
    >
      <div className="relative bg-cream w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl">

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 rounded-full bg-espresso/10 p-2 hover:bg-espresso/20 transition"
          aria-label="Close"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="grid md:grid-cols-2 gap-0">
          {/* Image gallery */}
          <div className="bg-parch rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none overflow-hidden">
            <div className="relative aspect-square">
              {images.length > 0 ? (
                <Image
                  src={images[activeImg]}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-6xl opacity-10">🧵</div>
              )}
            </div>
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto scroll-hide">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition ${
                      activeImg === i ? 'border-espresso' : 'border-transparent opacity-60 hover:opacity-90'
                    }`}
                  >
                    <Image src={img} alt="" width={56} height={56} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col">
            <p className="section-label">{product.category ?? 'Handmade'}</p>
            <h2 className="font-serif text-3xl font-bold text-espresso mt-2 leading-tight">
              {product.name}
            </h2>

            {creator && (
              <Link href={`/creators/${creator.id}`} onClick={onClose} className="mt-2 text-sm text-warm hover:text-espresso transition">
                by {creator.name}
              </Link>
            )}

            <p className="font-serif text-3xl font-bold text-espresso mt-4">
              {formatPrice(product.price)}
            </p>

            <p className="mt-4 text-sm text-warm leading-relaxed flex-1">
              {product.description}
            </p>

            {product.acceptCustom && (
              <div className="mt-4 rounded-2xl bg-parch border border-warm/10 px-4 py-3">
                <p className="text-xs font-semibold text-espresso mb-1">✦ Custom Orders Welcome</p>
                <p className="text-xs text-warm">{creator?.customizationDetails ?? 'Contact the maker to discuss a custom piece.'}</p>
              </div>
            )}

            {/* CTA */}
            <div className="mt-6 space-y-2">
              {isLoggedIn ? (
                <>
                  {(creator?.contact || creator?.email) && (
                    <a
                      href={contactUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full rounded-full bg-espresso text-cream py-3 text-sm font-medium hover:bg-terra transition"
                    >
                      {creator?.contact ? '💬 Message on WhatsApp' : '✉️ Send Email'}
                    </a>
                  )}
                  <Link
                    href={`/creators/${product.creatorId}`}
                    onClick={onClose}
                    className="flex items-center justify-center w-full rounded-full border border-espresso/20 text-espresso py-3 text-sm font-medium hover:bg-espresso hover:text-cream transition"
                  >
                    View Creator Profile
                  </Link>
                </>
              ) : (
                <div className="rounded-2xl bg-parch border border-warm/10 px-4 py-4 text-center">
                  <p className="text-xs text-warm mb-3">Sign in to contact this maker and request custom orders.</p>
                  <div className="flex gap-2">
                    <Link href="/login"  onClick={onClose} className="flex-1 rounded-full bg-espresso text-cream py-2.5 text-xs font-medium text-center hover:bg-terra transition">Sign In</Link>
                    <Link href="/signup" onClick={onClose} className="flex-1 rounded-full border border-espresso/20 text-espresso py-2.5 text-xs font-medium text-center hover:bg-espresso hover:text-cream transition">Sign Up</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Default export for convenience
export default ProductCard;
