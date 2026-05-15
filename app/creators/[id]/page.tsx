import type { Metadata } from 'next';
import { fetchCreatorById } from '@/lib/firebase/db';
import CreatorProfileClient from './CreatorProfileClient';

interface Props {
  params: Promise<{ id: string }>;
}

// generateMetadata runs on the server → perfect for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id }   = await params;
  const creator  = await fetchCreatorById(id);

  if (!creator) {
    return { title: 'Creator Not Found' };
  }

  return {
    title:       creator.name,
    description: creator.bio?.slice(0, 155) ?? `Shop handmade pieces by ${creator.name} on Handmade Royale.`,
    openGraph: {
      title:       `${creator.name} — Handmade Royale`,
      description: creator.bio?.slice(0, 155),
      images:      creator.profileImage ? [{ url: creator.profileImage }] : [],
    },
  };
}

export default async function CreatorDetailPage({ params }: Props) {
  const { id }  = await params;
  const creator = await fetchCreatorById(id);

  if (!creator) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-24 text-center">
        <p className="font-serif text-3xl text-espresso mb-4">Creator not found</p>
        <a href="/creators" className="text-sm text-warm hover:text-espresso transition">← Back to creators</a>
      </div>
    );
  }

  // Pass initial data from server → client component
  // Client component will re-fetch products (they change often)
  return <CreatorProfileClient creatorId={id} initialCreator={creator} />;
}
