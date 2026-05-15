'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase/auth';
import {
  fetchProductsByCreator,
  saveProduct,
  deleteProduct,
  fetchCreatorById,
} from '@/lib/firebase/db';
import { formatPrice, truncate } from '@/lib/utils';
import type { Creator, Product } from '@/lib/types';

const CATEGORIES = ['Textiles', 'Ceramics', 'Jewellery', 'Art', 'Woodwork', 'Leather', 'Other'];

// ── Empty product form state ──────────────────────────────────────
function emptyForm() {
  return {
    name:        '',
    description: '',
    price:       '',
    category:    'Other',
    images:      '',       // comma-separated URLs
    acceptCustom: false,
  };
}

export default function DashboardPage() {
  const { user, userDoc, loading: authLoading } = useAuth();
  const router = useRouter();

  const [creator,   setCreator]   = useState<Creator | null>(null);
  const [products,  setProducts]  = useState<Product[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [editId,    setEditId]    = useState<string | null>(null);
  const [form,      setForm]      = useState(emptyForm());
  const [saving,    setSaving]    = useState(false);
  const [formError, setFormError] = useState('');

  // Wait for auth, then guard
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace('/login'); return; }
    if (!userDoc?.isCreator || !userDoc.creatorId) { router.replace('/become-creator'); return; }
  }, [authLoading, user, userDoc, router]);

  // Load creator + products
  useEffect(() => {
    if (!userDoc?.creatorId) return;
    async function load() {
      const [c, p] = await Promise.all([
        fetchCreatorById(userDoc!.creatorId!),
        fetchProductsByCreator(userDoc!.creatorId!),
      ]);
      setCreator(c);
      setProducts(p);
      setLoading(false);
    }
    load();
  }, [userDoc]);

  function openNew() {
    setEditId(null);
    setForm(emptyForm());
    setFormError('');
    setShowForm(true);
  }

  function openEdit(product: Product) {
    setEditId(product.id);
    setForm({
      name:         product.name,
      description:  product.description,
      price:        String(product.price),
      category:     product.category ?? 'Other',
      images:       (product.images ?? []).join(', '),
      acceptCustom: !!product.acceptCustom,
    });
    setFormError('');
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!userDoc?.creatorId) return;
    const price = parseFloat(form.price);
    if (!form.name.trim())   { setFormError('Product name is required.'); return; }
    if (isNaN(price) || price <= 0) { setFormError('Enter a valid price.'); return; }

    setSaving(true);
    setFormError('');
    try {
      const images = form.images.split(',').map(s => s.trim()).filter(Boolean);
      await saveProduct(userDoc.creatorId, {
        ...(editId ? { id: editId } : {}),
        name:         form.name.trim(),
        description:  form.description.trim(),
        price,
        category:     form.category,
        images,
        acceptCustom: form.acceptCustom,
      });
      // Reload
      const updated = await fetchProductsByCreator(userDoc.creatorId);
      setProducts(updated);
      setShowForm(false);
    } catch {
      setFormError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(productId: string) {
    if (!userDoc?.creatorId) return;
    if (!confirm('Delete this product? This cannot be undone.')) return;
    await deleteProduct(userDoc.creatorId, productId);
    setProducts(prev => prev.filter(p => p.id !== productId));
  }

  // ── Guards ────────────────────────────────────────────────────
  if (authLoading || loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-14">
        <div className="skeleton h-10 w-48 rounded-2xl mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => <div key={i} className="skeleton rounded-2xl h-60" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-14">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <p className="section-label mb-1">Creator Dashboard</p>
          <h1 className="font-serif text-4xl font-bold text-espresso">
            {creator?.name ?? 'Your Studio'}
          </h1>
        </div>
        <div className="flex gap-2">
          {creator && (
            <Link
              href={`/creators/${creator.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-warm/20 text-espresso px-4 py-2.5 text-xs font-medium hover:bg-parch transition"
            >
              View Public Profile →
            </Link>
          )}
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-full bg-espresso text-cream px-5 py-2.5 text-xs font-medium hover:bg-terra transition"
          >
            + Add Product
          </button>
        </div>
      </div>

      {/* Products grid */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-warm/10 bg-parch py-16 text-center">
          <p className="text-warm text-sm mb-4">You haven&apos;t listed any products yet.</p>
          <button onClick={openNew} className="inline-flex items-center bg-espresso text-cream rounded-full px-6 py-2.5 text-sm font-medium hover:bg-terra transition">
            Add Your First Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map(product => (
            <article key={product.id} className="rounded-2xl border border-warm/10 bg-white overflow-hidden shadow-sm">
              {/* Image */}
              <div className="relative aspect-[4/3] bg-parch">
                {product.images?.[0] ? (
                  <Image src={product.images[0]} alt={product.name} fill className="object-cover" sizes="33vw" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-10">🧵</div>
                )}
              </div>
              {/* Info */}
              <div className="p-4">
                <p className="text-[10px] uppercase tracking-widest text-warm">{product.category}</p>
                <h3 className="font-serif text-lg font-semibold text-espresso mt-0.5">{truncate(product.name, 40)}</h3>
                <p className="font-serif text-base font-bold text-espresso mt-1">{formatPrice(product.price)}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => openEdit(product)}
                    className="flex-1 rounded-full border border-warm/20 text-espresso py-2 text-xs font-medium hover:bg-parch transition">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(product.id)}
                    className="flex-1 rounded-full border border-red-100 text-red-500 py-2 text-xs font-medium hover:bg-red-50 transition">
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Product form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-espresso/60 backdrop-blur-sm p-0 sm:p-4">
          <div className="relative bg-cream w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl p-6">
            <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 rounded-full bg-espresso/10 p-2 hover:bg-espresso/20 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h2 className="font-serif text-2xl font-bold text-espresso mb-6">
              {editId ? 'Edit Product' : 'New Product'}
            </h2>

            {formError && (
              <div className="mb-4 rounded-2xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">{formError}</div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-espresso mb-1.5">Product Name *</label>
                <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
                  className="w-full rounded-2xl border border-warm/20 bg-white px-4 py-3 text-sm focus:border-espresso/40 focus:outline-none focus:ring-2 focus:ring-espresso/10 transition" />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-espresso mb-1.5">Description *</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} required
                  className="w-full rounded-2xl border border-warm/20 bg-white px-4 py-3 text-sm focus:border-espresso/40 focus:outline-none focus:ring-2 focus:ring-espresso/10 transition resize-none" />
              </div>

              {/* Price + Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-espresso mb-1.5">Price (₹) *</label>
                  <input type="number" min="1" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required
                    className="w-full rounded-2xl border border-warm/20 bg-white px-4 py-3 text-sm focus:border-espresso/40 focus:outline-none focus:ring-2 focus:ring-espresso/10 transition" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-espresso mb-1.5">Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-2xl border border-warm/20 bg-white px-4 py-3 text-sm focus:border-espresso/40 focus:outline-none focus:ring-2 focus:ring-espresso/10 transition">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {/* Image URLs */}
              <div>
                <label className="block text-xs font-medium text-espresso mb-1.5">Image URLs (comma-separated)</label>
                <textarea value={form.images} onChange={e => setForm(f => ({ ...f, images: e.target.value }))} rows={2}
                  className="w-full rounded-2xl border border-warm/20 bg-white px-4 py-3 text-sm focus:border-espresso/40 focus:outline-none focus:ring-2 focus:ring-espresso/10 transition resize-none"
                  placeholder="https://…, https://…" />
                <p className="mt-1 text-[11px] text-warm">Use Cloudinary or Firebase Storage to host your images.</p>
              </div>

              {/* Custom orders */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.acceptCustom} onChange={e => setForm(f => ({ ...f, acceptCustom: e.target.checked }))}
                  className="w-4 h-4 rounded accent-espresso" />
                <span className="text-sm text-espresso">Accept custom orders for this item</span>
              </label>

              <button type="submit" disabled={saving}
                className="w-full rounded-full bg-espresso text-cream py-3.5 text-sm font-medium hover:bg-terra transition-all disabled:opacity-50">
                {saving ? 'Saving…' : editId ? 'Save Changes' : 'Add Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
