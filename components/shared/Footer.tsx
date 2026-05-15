import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-espresso text-cream/70 py-10 px-6 md:px-10">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-6 text-sm">
        <div>
          <p className="font-serif text-xl text-cream mb-1">Handmade Royale</p>
          <p className="text-cream/50 text-xs max-w-xs">
            A curated gallery for handmade art. Supporting independent makers worldwide.
          </p>
        </div>
        <nav className="flex gap-8 text-xs">
          <div className="space-y-2">
            <Link href="/explore"        className="block hover:text-cream transition">Explore</Link>
            <Link href="/creators"       className="block hover:text-cream transition">Creators</Link>
            <Link href="/become-creator" className="block hover:text-cream transition">Become a Creator</Link>
          </div>
        </nav>
      </div>
      <p className="max-w-6xl mx-auto mt-6 pt-6 border-t border-cream/10 text-xs text-cream/40">
        &copy; {new Date().getFullYear()} Handmade Royale. All rights reserved.
      </p>
    </footer>
  );
}
