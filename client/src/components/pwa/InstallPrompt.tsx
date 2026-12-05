// client/src/components/pwa/InstallPrompt.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Share, PlusSquare, Sparkles, Leaf } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Check if already running in standalone mode (already installed)
    const isStandaloneMode =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    if (isStandaloneMode) {
      setIsStandalone(true);
      return;
    }

    // Check if user dismissed recently (wait 5 days before asking again)
    const dismissedAt = localStorage.getItem('vh_pwa_dismissed');
    if (dismissedAt && Date.now() - Number(dismissedAt) < 5 * 24 * 60 * 60 * 1000) {
      return;
    }

    // Detect iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent) && !(window as any).MSStream;
    setIsIOS(isIOSDevice);

    if (isIOSDevice) {
      // Delay showing iOS tooltip slightly so it doesn't interrupt page load
      const timer = setTimeout(() => setVisible(true), 3500);
      return () => clearTimeout(timer);
    }

    // Listen for Chrome/Edge/Android beforeinstallprompt event
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Listen for successful install
    window.addEventListener('appinstalled', () => {
      setVisible(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem('vh_pwa_dismissed', Date.now().toString());
  };

  if (isStandalone || !visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', damping: 22, stiffness: 220 }}
        className="fixed bottom-4 left-4 right-4 z-[55] mx-auto max-w-md"
      >
        <div className="relative overflow-hidden rounded-3xl bg-[#16171A] p-4 text-[#F5F2EB] shadow-2xl border border-[#D4AF37]/35 backdrop-blur-md">
          {/* Subtle gold accent light */}
          <div className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full bg-[#D4AF37]/20 blur-2xl" />

          <button
            onClick={handleDismiss}
            aria-label="Dismiss install prompt"
            className="absolute top-3.5 right-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-neutral-300 hover:bg-white/20 transition"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-start gap-3.5 pr-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F2921] border border-[#D4AF37] text-[#D4AF37]">
              <Leaf className="h-6 w-6" />
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
                  App Available
                </span>
                <Sparkles className="h-3 w-3 text-[#D4AF37]" />
              </div>

              <h4 className="text-sm font-black text-white">Install Verdant Hide App</h4>

              <p className="mt-0.5 text-xs text-neutral-400 leading-snug">
                Faster shopping, instant access from home screen & zero Play Store download needed.
              </p>
            </div>
          </div>

          {/* Android / Desktop Install Button */}
          {deferredPrompt && (
            <div className="mt-3.5 flex items-center gap-2">
              <button
                onClick={handleInstallClick}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#D4AF37] py-2.5 px-4 text-xs font-black uppercase tracking-wider text-[#16171A] transition hover:bg-[#e4be4a] active:scale-95"
              >
                <Download className="h-4 w-4" />
                Install App Now
              </button>
              <button
                onClick={handleDismiss}
                className="rounded-full border border-white/20 px-3.5 py-2.5 text-xs font-bold text-neutral-400 hover:bg-white/5"
              >
                Later
              </button>
            </div>
          )}

          {/* iOS Safari Guide (When on iPhone/iPad) */}
          {isIOS && !deferredPrompt && (
            <div className="mt-3 rounded-2xl bg-white/5 p-3 text-[11px] text-neutral-300 space-y-1.5 border border-white/10">
              <p className="font-bold text-white flex items-center gap-1.5">
                Install on iPhone / iPad:
              </p>
              <p className="flex items-center gap-1.5">
                1. Tap the <Share className="inline h-3.5 w-3.5 text-[#D4AF37]" /> <strong>Share</strong> button at bottom of Safari
              </p>
              <p className="flex items-center gap-1.5">
                2. Select <PlusSquare className="inline h-3.5 w-3.5 text-[#D4AF37]" /> <strong>&ldquo;Add to Home Screen&rdquo;</strong>
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}