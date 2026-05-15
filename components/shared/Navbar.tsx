'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase/auth';
import { getInitials } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/explore',        label: 'Explore' },
  { href: '/creators',       label: 'Creators' },
  { href: '/become-creator', label: 'Become a Creator', hideWhenCreator: true },
  { href: '/dashboard',      label: 'Dashboard',        showWhenCreator: true },
];

export default function Navbar() {
  const { user, userDoc, signOut } = useAuth();
  const pathname = usePathname();
  const router   = useRouter();
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isCreator = !!userDoc?.isCreator;

  const visibleLinks = NAV_LINKS.filter(link => {
    if (link.hideWhenCreator && isCreator)  return false;
    if (link.showWhenCreator && !isCreator) return false;
    return true;
  });

  async function handleSignOut() {
    await signOut();
    setProfileOpen(false);
    router.push('/');
  }

  const displayName = user?.displayName ?? user?.email ?? 'Profile';

  return (
    <header className="sticky top-0 z-50 bg-cream/90 backdrop-blur-md border-b border-warm/10">
      <div className="max-w-6xl mx-auto px-6 md:px-10 flex items-center justify-between py-5">

        {/* Logo */}
        <Link href="/" className="font-serif text-2xl font-bold tracking-tight text-espresso hover:text-gold transition-colors">
          Handmade Royale
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {visibleLinks.map(link => (
            <Link key={link.href} href={link.href}
              className={`transition-colors ${pathname === link.href ? 'text-gold' : 'text-warm hover:text-espresso'}`}>
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Auth area */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative hidden md:block">
              <button
                onClick={() => setProfileOpen(p => !p)}
                className="flex items-center gap-2 rounded-full border border-warm/20 bg-white/70 px-3 py-1.5 text-sm font-medium text-espresso hover:border-gold/40 transition-all"
              >
                {user.photoURL
                  ? <img src={user.photoURL} alt={displayName} className="h-7 w-7 rounded-full object-cover" />
                  : <span className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso text-[10px] font-bold text-cream">{getInitials(displayName)}</span>
                }
                <span className="max-w-[120px] truncate">{displayName}</span>
                <svg className="h-3.5 w-3.5 text-warm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-warm/10 bg-cream shadow-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-warm/10">
                    <p className="text-[10px] uppercase tracking-widest text-warm">Signed In</p>
                    <p className="mt-1 text-sm font-medium text-espresso truncate">{displayName}</p>
                  </div>
                  <div className="px-2 py-2 space-y-0.5">
                    {isCreator
                      ? <Link href="/dashboard"      onClick={() => setProfileOpen(false)} className="block px-3 py-2 rounded-xl text-sm text-espresso hover:bg-parch transition">Dashboard</Link>
                      : <Link href="/become-creator" onClick={() => setProfileOpen(false)} className="block px-3 py-2 rounded-xl text-sm text-espresso hover:bg-parch transition">Become a Creator</Link>
                    }
                    <button onClick={handleSignOut} className="block w-full text-left px-3 py-2 rounded-xl text-sm text-terra hover:bg-parch transition">
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link href="/login"  className="px-4 py-2 rounded-xl text-xs font-medium bg-espresso text-cream hover:bg-espresso/80 transition">Sign In</Link>
              <Link href="/signup" className="px-4 py-2 rounded-xl text-xs font-medium border border-espresso/20 text-espresso hover:bg-espresso hover:text-cream transition">Sign Up</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button onClick={() => setMenuOpen(p => !p)} className="md:hidden rounded-lg p-2 hover:bg-parch transition" aria-label="Toggle menu">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-warm/10 bg-parch px-6 pb-4">
          {user && (
            <div className="flex items-center gap-3 py-4 border-b border-warm/10">
              {user.photoURL
                ? <img src={user.photoURL} alt={displayName} className="h-9 w-9 rounded-full object-cover" />
                : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-xs font-bold text-cream">{getInitials(displayName)}</span>
              }
              <div>
                <p className="text-[10px] uppercase tracking-widest text-warm">Profile</p>
                <p className="text-sm font-medium text-espresso truncate">{displayName}</p>
              </div>
            </div>
          )}
          <div className="space-y-1 pt-3">
            {visibleLinks.map(link => (
              <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}
                className={`block rounded-xl px-2 py-2 text-sm ${pathname === link.href ? 'text-gold' : 'text-espresso'}`}>
                {link.label}
              </Link>
            ))}
            {user
              ? <button onClick={handleSignOut} className="block w-full text-left rounded-xl px-2 py-2 text-sm text-terra">Sign Out</button>
              : <>
                  <Link href="/login"  onClick={() => setMenuOpen(false)} className="block rounded-xl px-2 py-2 text-sm font-medium text-espresso">Sign In</Link>
                  <Link href="/signup" onClick={() => setMenuOpen(false)} className="block rounded-xl px-2 py-2 text-sm text-espresso">Sign Up</Link>
                </>
            }
          </div>
        </div>
      )}
    </header>
  );
}
