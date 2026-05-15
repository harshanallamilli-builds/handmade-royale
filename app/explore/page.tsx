import type { Metadata } from 'next';
import ExploreClient from './ExploreClient';

export const metadata: Metadata = {
  title:       'Explore Handmade Creations',
  description: 'Browse all handmade products from independent creators — textiles, ceramics, jewellery, and more.',
};

export default function ExplorePage() {
  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-14">
      <p className="section-label mb-2">Browse</p>
      <div className="divider" />
      <h1 className="font-serif text-5xl font-bold text-espresso mb-2">Explore creations</h1>
      <p className="text-warm mb-10 text-sm">
        Every piece is made by hand, by someone who chose craft over convenience.
      </p>
      <ExploreClient />
    </div>
  );
}
