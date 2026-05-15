'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase/auth';
import { saveCreator } from '@/lib/firebase/db';
import { update, ref } from 'firebase/database';
import { db } from '@/lib/firebase/config';

export default function BecomeCreatorPage() {
  const { user, userDoc } = useAuth();
  const router = useRouter();
  const [name,             setName]             = useState(user?.displayName ?? '');
  const [bio,              setBio]              = useState('');
  const [contact,          setContact]          = useState('');
  const [customization,    setCustomization]    = useState(false);
  const [customDetails,    setCustomDetails]    = useState('');
  const [error,            setError]            = useState('');
  const [loading,          setLoading]          = useState(false);

  // If already a creator, redirect to dashboard
  if (userDoc?.isCreator) {
    router.replace('/dashboard');
    return null;
  }

  // If not logged in, send to sign up
  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 py-14">
        <div className="text-center max-w-md">
          <p className="section-label mb-2">Creator Program</p>
          <div className="divider mx-auto" />
          <h1 className="font-serif text-4xl font-bold text-espresso mb-4">First, create an account</h1>
          <p className="text-warm mb-6 text-sm">You need a free account before setting up your maker profile.</p>
          <a href="/signup" className="inline-flex items-center bg-espresso text-cream rounded-full px-7 py-3.5 text-sm font-medium hover:bg-terra transition-all">
            Create Free Account
          </a>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError('');
    setLoading(true);
    try {
      // 1. Create creator document
      const creator = await saveCreator({
        name,
        bio,
        contact,
        profileImage: user.photoURL ?? '',
        email:        user.email ?? '',
        customization,
        customizationDetails: customization ? customDetails : '',
        featured: false,
      });

      // 2. Mark user as creator in users collection
      await update(ref(db, `users/${user.uid}`), {
        isCreator: true,
        creatorId: creator.id,
      });

      router.push('/dashboard');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 md:px-10 py-14">
      <p className="section-label mb-2">Creator Program</p>
      <div className="divider" />
      <h1 className="font-serif text-4xl font-bold text-espresso mb-2">Set up your maker profile</h1>
      <p className="text-warm mb-10 text-sm">This is how buyers will discover you. Be authentic.</p>

      {error && (
        <div className="mb-6 rounded-2xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-medium text-espresso mb-1.5">Your Name / Studio Name *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} required
            className="w-full rounded-2xl border border-warm/20 bg-white px-4 py-3 text-sm text-espresso focus:border-espresso/40 focus:outline-none focus:ring-2 focus:ring-espresso/10 transition"
            placeholder="e.g. Ananya's Studio" />
        </div>

        <div>
          <label className="block text-xs font-medium text-espresso mb-1.5">Your Story *</label>
          <textarea value={bio} onChange={e => setBio(e.target.value)} required rows={5}
            className="w-full rounded-2xl border border-warm/20 bg-white px-4 py-3 text-sm text-espresso focus:border-espresso/40 focus:outline-none focus:ring-2 focus:ring-espresso/10 transition resize-none"
            placeholder="Tell buyers who you are, what you make, and why you make it. The more personal, the better." />
        </div>

        <div>
          <label className="block text-xs font-medium text-espresso mb-1.5">WhatsApp Number</label>
          <input type="tel" value={contact} onChange={e => setContact(e.target.value)}
            className="w-full rounded-2xl border border-warm/20 bg-white px-4 py-3 text-sm text-espresso focus:border-espresso/40 focus:outline-none focus:ring-2 focus:ring-espresso/10 transition"
            placeholder="+91 98765 43210" />
          <p className="mt-1.5 text-[11px] text-warm">Buyers use this to contact you. Leave blank to use your account email instead.</p>
        </div>

        <div className="rounded-2xl border border-warm/10 bg-parch p-5">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={customization} onChange={e => setCustomization(e.target.checked)}
              className="w-4 h-4 rounded accent-espresso" />
            <span className="text-sm font-medium text-espresso">I accept custom orders</span>
          </label>
          {customization && (
            <div className="mt-4">
              <label className="block text-xs font-medium text-espresso mb-1.5">Describe what you can customise</label>
              <textarea value={customDetails} onChange={e => setCustomDetails(e.target.value)} rows={3}
                className="w-full rounded-2xl border border-warm/20 bg-white px-4 py-3 text-sm text-espresso focus:border-espresso/40 focus:outline-none focus:ring-2 focus:ring-espresso/10 transition resize-none"
                placeholder="e.g. Names, colours, sizes, special materials…" />
            </div>
          )}
        </div>

        <button type="submit" disabled={loading}
          className="w-full rounded-full bg-espresso text-cream py-3.5 text-sm font-medium hover:bg-terra transition-all disabled:opacity-50">
          {loading ? 'Creating your profile…' : 'Create My Maker Profile'}
        </button>
      </form>
    </div>
  );
}
