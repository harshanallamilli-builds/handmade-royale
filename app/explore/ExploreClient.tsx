'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/firebase/auth';
import { fetchProductsByCategory, fetchAllCreators } from '@/lib/firebase/db';
import { ProductCard, ProductModal } from '@/components/cards/ProductCard';
import type { Creator, Product } from '@/lib/types';

const CATEGORIES = ['all', 'Textiles', 'Ceramics', 'Jewellery', 'Art', 'Woodwork', 'Leather', 'Other'];

export default function ExploreClient() {
  const { user } = useAuth();
  const [products,      setProducts]      = useState<Product[]>([]);
  const [creatorMap,    setCreatorMap]    = useState<Record<string, Creator>>({});
  const [loading,       setLoading]       = useState(true);
  const [category,      setCategory]      = useState('all');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [prods, creators] = await Promise.all([
          fetchProductsByCategory(category),
          fetchAllCreators(),
        ]);
        const map: Record<string, Creator> = {};
        creators.forEach(c => { map[c.id] = c; });
        setProducts(prods);
        setCreatorMap(map);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [category]);

  return (
    <>
      {/* Category filter pills */}
      <div className="flex gap-2 flex-wrap mb-8">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all capitalize ${
              category === cat
                ? 'bg-espresso text-cream'
                : 'border border-warm/20 text-warm hover:border-espresso/40 hover:text-espresso'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="skeleton rounded-2xl h-72" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-warm/10 bg-parch py-16 text-center">
          <p className="text-warm text-sm">No products in this category yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <ProductCard
                product={product}
                creator={creatorMap[product.creatorId]}
                isLoggedIn={!!user}
                onClick={() => setActiveProduct(product)}
              />
            </motion.div>
          ))}
        </div>
      )}

      {activeProduct && (
        <ProductModal
          product={activeProduct}
          creator={creatorMap[activeProduct.creatorId]}
          isLoggedIn={!!user}
          onClose={() => setActiveProduct(null)}
        />
      )}
    </>
  );
}
