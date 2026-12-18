// client/src/components/pwa/InstallPrompt.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  X,
  Share,
  PlusSquare,
  Sparkles,
  Leaf,
  CheckCircle2,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';

const APK_DOWNLOAD_URL = '/TEROVA.apk';

export default function InstallPrompt() {
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [visible, setVisible] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    // Do not show if already running inside installed PWA standalone window
    if (window.matchMedia('(display-mode: standalone)').matches) {
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(ua) && !(window as any).MSStream;
    const isAndroidDevice = /android/.test(ua);
    setIsIOS(isIOSDevice);
    setIsAndroid(isAndroidDevice);

   const onBeforeInstallPrompt = (e: Event) => {
  const dismissedAt = localStorage.getItem('TRV_apk_dismissed');
  const isDismissed =
    Boolean(dismissedAt) &&
    Date.now() - Number(dismissedAt) < 3 * 24 * 60 * 60 * 1000;

  if (isDismissed || window.location.pathname.startsWith('/admin')) {
    return; // Let Chrome handle normally without suppressing silently
  }

  e.preventDefault();
  setDeferredPrompt(e);
  setVisible(true);
};

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    // Fallback timer for iOS Safari & Android APK banner
    const dismissedAt = localStorage.getItem('TRV_apk_dismissed');
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (!dismissedAt || Date.now() - Number(dismissedAt) >= 3 * 24 * 60 * 60 * 1000) {
      timer = setTimeout(() => setVisible(true), 2000);
    }

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem('TRV_apk_dismissed', Date.now().toString());
  };

  if (!visible) return null;

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', damping: 22, stiffness: 220 }}
          className="fixed bottom-4 left-4 right-4 z-[55] mx-auto max-w-md"
        >
          <div className="relative overflow-hidden rounded-3xl bg-[#16171A] p-4 text-[#F5F2EB] shadow-2xl border border-[#D4AF37]/40 backdrop-blur-md">
            <button
              onClick={handleDismiss}
              aria-label="Dismiss banner"
              className="absolute top-3.5 right-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-neutral-300 hover:bg-white/20 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <img
                src="/images/terova-icon.png"
                alt="TEROVA"
                className="h-12 w-12 shrink-0 rounded-2xl object-contain shadow-md border border-[#D4AF37]/50 bg-[#182918]"
              />

              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
                    Official App Experience
                  </span>
                  <Sparkles className="h-3 w-3 text-[#D4AF37]" />
                </div>

                <h4 className="text-sm font-black text-white">Install TEROVA App</h4>

                <p className="mt-0.5 text-xs text-neutral-400 leading-snug">
                  Faster shopping, instant order tracking &amp; home-screen access.
                </p>
              </div>
            </div>

            {isIOS ? (
              <div className="mt-3 rounded-2xl bg-white/5 p-3 text-[11px] text-neutral-300 space-y-1 border border-white/10">
                <p className="font-bold text-white">iPhone / iPad users:</p>
                <p>
                  1. Tap <Share className="inline h-3.5 w-3.5 text-[#D4AF37]" />{' '}
                  <strong>Share</strong> in Safari
                </p>
                <p>
                  2. Select <PlusSquare className="inline h-3.5 w-3.5 text-[#D4AF37]" />{' '}
                  <strong>Add to Home Screen</strong>
                </p>
              </div>
            ) : (
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {deferredPrompt && (
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#D4AF37] py-2.5 px-4 text-xs font-black uppercase tracking-wider text-[#16171A] transition hover:bg-[#e4be4a] active:scale-95 shadow-md"
                  >
                    <Smartphone className="h-4 w-4" />
                    Install PWA App
                  </button>
                )}

                {(isAndroid || !deferredPrompt) && (
                  <a
                    href={APK_DOWNLOAD_URL}
                    download="TEROVA.apk"
                    onClick={() => setShowGuideModal(true)}
                    className={`flex-1 inline-flex items-center justify-center gap-2 rounded-full py-2.5 px-4 text-xs font-black uppercase tracking-wider transition active:scale-95 shadow-md ${
                      deferredPrompt
                        ? 'border border-[#D4AF37]/60 text-[#D4AF37] hover:bg-white/5'
                        : 'bg-[#D4AF37] text-[#16171A] hover:bg-[#e4be4a]'
                    }`}
                  >
                    <Download className="h-4 w-4" />
                    Download APK
                  </a>
                )}

                <button
                  onClick={handleDismiss}
                  className="rounded-full border border-white/20 px-3.5 py-2.5 text-xs font-bold text-neutral-400 hover:bg-white/5"
                >
                  Later
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* 3-STEP APK INSTALLATION GUIDE MODAL */}
      <AnimatePresence>
        {showGuideModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl bg-white p-6 text-[#16171A] shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <h3 className="text-base font-black">Downloading APK...</h3>
                </div>
                <button onClick={() => setShowGuideModal(false)} aria-label="Close guide">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-xs text-neutral-600">
                Your download has started. Follow these 3 simple steps to complete installation on your phone:
              </p>

              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5 rounded-xl bg-[#F6F4EF] p-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16171A] text-[10px] font-bold text-white">
                    1
                  </span>
                  <p className="text-neutral-700">
                    If your browser shows <strong>&ldquo;File might be harmful&rdquo;</strong>, tap{' '}
                    <strong>&ldquo;Download anyway&rdquo;</strong>.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl bg-[#F6F4EF] p-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16171A] text-[10px] font-bold text-white">
                    2
                  </span>
                  <p className="text-neutral-700">
                    Once downloaded, tap <strong>Open</strong> from your notification bar or Downloads folder.
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl bg-[#F6F4EF] p-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16171A] text-[10px] font-bold text-white">
                    3
                  </span>
                  <p className="text-neutral-700">
                    Tap <strong>Install</strong> (if prompted, enable{' '}
                    <em>&ldquo;Allow from this source&rdquo;</em> in your browser settings).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-2.5 text-[11px] text-amber-900 border border-amber-200">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
                <span>Verified safe &amp; official release from TEROVA.</span>
              </div>

              <button
                onClick={() => setShowGuideModal(false)}
                className="w-full rounded-full bg-[#16171A] py-3 text-xs font-bold uppercase tracking-wider text-white"
              >
                Got It!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}