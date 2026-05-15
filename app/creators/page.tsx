import type { Metadata } from 'next';
import CreatorsClient from './CreatorsClient';

export const metadata: Metadata = {
  title:       'Meet the Makers',
  description: 'Browse independent artisans and craftspeople on Handmade Royale. Find your favourite maker and commission something unique.',
};

export default function CreatorsPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-14">
      <p className="section-label mb-2">The Makers</p>
      <div className="divider" />
      <h1 className="font-serif text-5xl font-bold text-espresso mb-2">Meet the creators</h1>
      <p className="text-warm mb-10 text-sm">
        Every maker here chose slow over fast, and meaning over mass production.
      </p>
      <CreatorsClient />
    </div>
  );
}
