// client/src/components/pwa/InstallPrompt.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Share, PlusSquare, Sparkles, Leaf, CheckCircle2, ShieldAlert } from 'lucide-react';

// 👇 PASTE YOUR GITHUB RELEASE OR EXPO DIRECT APK URL HERE 👇
 const APK_DOWNLOAD_URL = '/VerdantHide.apk';

export default function InstallPrompt() {
  const [isIOS, setIsIOS] = useState(false);
  const [visible, setVisible] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    // Check if dismissed within the last 3 days
    const dismissedAt = localStorage.getItem('vh_apk_dismissed');
    if (dismissedAt && Date.now() - Number(dismissedAt) < 3 * 24 * 60 * 60 * 1000) {
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(ua) && !(window as any).MSStream;
    setIsIOS(isIOSDevice);

    // Show banner after 2 seconds on mobile/tablet
    const timer = setTimeout(() => setVisible(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleDownloadApk = () => {
    // Open APK link to start download
    window.location.href = APK_DOWNLOAD_URL;
    setShowGuideModal(true);
  };

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem('vh_apk_dismissed', Date.now().toString());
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
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F2921] border border-[#D4AF37] text-[#D4AF37]">
                <Leaf className="h-6 w-6" />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
                    Official Mobile App
                  </span>
                  <Sparkles className="h-3 w-3 text-[#D4AF37]" />
                </div>

                <h4 className="text-sm font-black text-white">Get Verdant Hide on Android</h4>

                <p className="mt-0.5 text-xs text-neutral-400 leading-snug">
                  Faster 60fps shopping, instant order tracking &amp; exclusive app offers.
                </p>
              </div>
            </div>

           {/* Android / Desktop Instant Direct Download */}
           {!isIOS ? (
             <div className="mt-3.5 flex items-center gap-2">
               <a
                 href={APK_DOWNLOAD_URL}
                 download="VerdantHide.apk"
                 onClick={() => setShowGuideModal(true)}
                 className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#D4AF37] py-2.5 px-4 text-xs font-black uppercase tracking-wider text-[#16171A] transition hover:bg-[#e4be4a] active:scale-95 shadow-md"
               >
                 <Download className="h-4 w-4" />
                 Download APK Directly
               </a>
               <button
                 onClick={handleDismiss}
                 className="rounded-full border border-white/20 px-3.5 py-2.5 text-xs font-bold text-neutral-400 hover:bg-white/5"
               >
                 Later
               </button>
             </div>
           ) : (
              /* iOS Instructions */
              <div className="mt-3 rounded-2xl bg-white/5 p-3 text-[11px] text-neutral-300 space-y-1 border border-white/10">
                <p className="font-bold text-white">iPhone / iPad users:</p>
                <p>
                  1. Tap <Share className="inline h-3.5 w-3.5 text-[#D4AF37]" /> <strong>Share</strong> in Safari
                </p>
                <p>
                  2. Select <PlusSquare className="inline h-3.5 w-3.5 text-[#D4AF37]" /> <strong>Add to Home Screen</strong>
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* REASSURING 3-STEP APK INSTALLATION GUIDE MODAL */}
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
                <button onClick={() => setShowGuideModal(false)}>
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
                    If your browser shows <strong>&ldquo;File might be harmful&rdquo;</strong>, tap <strong>&ldquo;Download anyway&rdquo;</strong> (standard Android notice for direct APKs).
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
                    Tap <strong>Install</strong> (if prompted, enable <em>&ldquo;Allow from this source&rdquo;</em> in your browser settings).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-2.5 text-[11px] text-amber-900 border border-amber-200">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
                <span>Verified safe &amp; official release from Verdant Hide.</span>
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