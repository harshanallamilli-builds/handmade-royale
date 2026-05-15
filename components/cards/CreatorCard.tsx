'use client';

import Image from 'next/image';
import Link from 'next/link';
import { getInitials, truncate } from '@/lib/utils';
import type { Creator } from '@/lib/types';

// ── Full creator grid card ───────────────────────────────────────

interface CreatorCardProps {
  creator: Creator;
}

export function CreatorCard({ creator }: CreatorCardProps) {
  return (
    <Link
      href={`/creators/${creator.id}`}
      className="group block rounded-2xl overflow-hidden border border-warm/10 bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      {/* Profile image */}
      <div className="relative h-48 bg-parch overflow-hidden">
        {creator.profileImage ? (
          <Image
            src={creator.profileImage}
            alt={creator.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-5xl font-serif font-bold text-warm/30">
              {getInitials(creator.name)}
            </span>
          </div>
        )}

        {creator.customization && (
          <span className="absolute top-3 left-3 rounded-full bg-espresso/80 px-2.5 py-1 text-[10px] font-medium text-cream backdrop-blur-sm">
            Custom Orders
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-5">
        <h3 className="font-serif text-xl font-semibold text-espresso leading-tight group-hover:text-gold transition-colors">
          {creator.name}
        </h3>
        <p className="mt-2 text-xs text-warm leading-relaxed line-clamp-3">
          {truncate(creator.bio, 120)}
        </p>
        <div className="mt-4 flex items-center gap-1 text-xs font-medium text-espresso">
          <span>View Profile</span>
          <svg className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

// ── Compact chip for horizontal carousels ────────────────────────

export function CreatorChip({ creator }: CreatorCardProps) {
  return (
    <Link
      href={`/creators/${creator.id}`}
      className="group flex-shrink-0 w-36 flex flex-col items-center text-center hover:-translate-y-1 transition-transform duration-200"
    >
      <div className="relative h-20 w-20 rounded-full overflow-hidden border-2 border-warm/10 bg-parch group-hover:border-gold/40 transition-colors">
        {creator.profileImage ? (
          <Image
            src={creator.profileImage}
            alt={creator.name}
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-serif text-xl font-bold text-warm/40">
              {getInitials(creator.name)}
            </span>
          </div>
        )}
      </div>
      <p className="mt-2 text-xs font-medium text-espresso leading-tight line-clamp-2 group-hover:text-gold transition-colors">
        {creator.name}
      </p>
    </Link>
  );
}

export default CreatorCard;
