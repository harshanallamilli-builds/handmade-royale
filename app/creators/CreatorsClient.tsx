'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchAllCreators } from '@/lib/firebase/db';
import { CreatorCard } from '@/components/cards/CreatorCard';
import type { Creator } from '@/lib/types';

export default function CreatorsClient() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    fetchAllCreators().then(setCreators).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="skeleton rounded-2xl h-64" />)}
      </div>
    );
  }

  if (!creators.length) {
    return (
      <div className="rounded-2xl border border-warm/10 bg-parch py-16 text-center">
        <p className="text-warm text-sm">No creators have joined yet. Check back soon!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {creators.map((creator, i) => (
        <motion.div
          key={creator.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
        >
          <CreatorCard creator={creator} />
        </motion.div>
      ))}
    </div>
  );
}
