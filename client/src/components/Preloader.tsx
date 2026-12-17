// src/components/Preloader.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [isSplitting, setIsSplitting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsSplitting(true), 250);
          setTimeout(() => onComplete(), 1050);
          return 100;
        }
        return prev + 4;
      });
    }, 35);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
        {/* Top Leather Curtain */}
        <motion.div
          initial={{ y: 0 }}
          animate={{ y: isSplitting ? '-100%' : 0 }}
          transition={{ duration: 0.85, ease: [0.77, 0, 0.175, 1] }}
          className="absolute top-0 left-0 right-0 h-1/2 bg-[#121314] border-b border-white/10"
        />

        {/* Bottom Leather Curtain */}
        <motion.div
          initial={{ y: 0 }}
          animate={{ y: isSplitting ? '100%' : 0 }}
          transition={{ duration: 0.85, ease: [0.77, 0, 0.175, 1] }}
          className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#121314]"
        />

        {/* Center Animated Emblem + Counter */}
        <motion.div
          animate={{ opacity: isSplitting ? 0 : 1, scale: isSplitting ? 1.15 : 1 }}
          transition={{ duration: 0.4 }}
          className="relative z-10 flex h-full flex-col items-center justify-center text-[#F5F2EB]"
        >
          <motion.img
            src="/images/terova-icon.png"
            alt="TEROVA"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="mb-6 h-20 w-20 rounded-2xl object-contain shadow-2xl border border-[#D4AF37]/30"
          />

          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold tracking-[0.4em] uppercase"
          >
            TEROVA
          </motion.h2>

          <p className="mt-2.5 text-[11px] uppercase tracking-[0.28em] text-[#D4AF37]">
            Luxury · Conscious · Timeless
          </p>
          
          <div className="mt-8 flex items-center gap-4">
            <div className="h-[2px] w-40 overflow-hidden bg-white/15">
              <motion.div
                className="h-full bg-[#D4AF37]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="w-10 text-xs font-mono text-[#D4AF37]">
              {progress}%
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}