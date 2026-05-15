import {
  ref, get, set, update, push, remove, serverTimestamp,
} from 'firebase/database';
import { db } from './config';
import type { Creator, Product } from '../types';

function mapToArray<T>(value: unknown): T[] {
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value as Record<string, T>).map(([id, item]) => ({
    id,
    ...(item as object),
  })) as T[];
}

function sortByNewest<T extends { updatedAt?: number; createdAt?: number }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => (b.updatedAt ?? b.createdAt ?? 0) - (a.updatedAt ?? a.createdAt ?? 0),
  );
}

function compact<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}

// ── Creators ─────────────────────────────────────────────────────

export async function fetchAllCreators(): Promise<Creator[]> {
  const snap = await get(ref(db, 'creators'));
  return sortByNewest(mapToArray<Creator>(snap.val()));
}

export async function fetchCreatorById(id: string): Promise<Creator | null> {
  const snap = await get(ref(db, `creators/${id}`));
  if (!snap.exists()) return null;
  return { id, ...snap.val() } as Creator;
}

export async function fetchFeaturedCreators(n = 6): Promise<Creator[]> {
  const all      = await fetchAllCreators();
  const featured = all.filter(c => c.featured);
  return (featured.length ? featured : all).slice(0, n);
}

export async function saveCreator(
  data: Partial<Creator> & { id?: string },
): Promise<Creator> {
  const { id, ...rest } = data;
  const payload = compact(rest);
  if (id) {
    await update(ref(db, `creators/${id}`), { ...payload, updatedAt: serverTimestamp() });
    const snap = await get(ref(db, `creators/${id}`));
    return { id, ...snap.val() } as Creator;
  }
  const newRef = push(ref(db, 'creators'));
  await set(newRef, {
    ...payload,
    featured: false,
    products: {},
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  const snap = await get(newRef);
  return { id: newRef.key!, ...snap.val() } as Creator;
}

// ── Products ─────────────────────────────────────────────────────

export async function fetchAllProducts(): Promise<Product[]> {
  const creators = await fetchAllCreators();
  const products: Product[] = [];
  creators.forEach(creator => {
    mapToArray<Product>(creator.products).forEach(p =>
      products.push({ ...p, creatorId: creator.id }),
    );
  });
  return sortByNewest(products);
}

export async function fetchProductsByCreator(creatorId: string): Promise<Product[]> {
  const snap = await get(ref(db, `creators/${creatorId}/products`));
  return sortByNewest(
    mapToArray<Product>(snap.val()).map(p => ({ ...p, creatorId })),
  );
}

export async function fetchFeaturedProducts(n = 6): Promise<Product[]> {
  return (await fetchAllProducts()).slice(0, n);
}

export async function saveProduct(
  creatorId: string,
  data: Partial<Product> & { id?: string },
): Promise<Product> {
  const { id, ...rest } = data;
  const payload = compact(rest);
  if (id) {
    await update(ref(db, `creators/${creatorId}/products/${id}`), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    const snap = await get(ref(db, `creators/${creatorId}/products/${id}`));
    return { id, creatorId, ...snap.val() } as Product;
  }
  const newRef = push(ref(db, `creators/${creatorId}/products`));
  await set(newRef, { ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  const snap = await get(newRef);
  return { id: newRef.key!, creatorId, ...snap.val() } as Product;
}

export async function deleteProduct(creatorId: string, productId: string): Promise<void> {
  await remove(ref(db, `creators/${creatorId}/products/${productId}`));
}

export async function fetchProductsByCategory(category: string): Promise<Product[]> {
  const all = await fetchAllProducts();
  if (!category || category === 'all') return all;
  return all.filter(p => p.category?.toLowerCase() === category.toLowerCase());
}
