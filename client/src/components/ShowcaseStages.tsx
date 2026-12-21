// client/src/components/ShowcaseStages.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  ChevronUp,
  ChevronDown,
  ArrowRight,
  ShoppingBag,
  Heart,
  Star,
  Leaf,
  Droplets,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import Footer from './Footer';

const arcVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 400 : -400,
    y: direction > 0 ? -280 : 320,
    rotate: direction > 0 ? 18 : -18,
    scale: 0.72,
    opacity: 0,
  }),
  center: {
    x: 0,
    y: 0,
    rotate: -3,
    scale: 1,
    opacity: 1,
    transition: { type: 'spring' as const, stiffness: 105, damping: 18, mass: 0.9 },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -400 : 400,
    y: direction > 0 ? 320 : -280,
    rotate: direction > 0 ? -20 : 20,
    scale: 0.72,
    opacity: 0,
    transition: { duration: 0.45, ease: [0.32, 0.72, 0, 1] as const },
  }),
};

interface Props {
  stage: number;
  direction: number;
  products: any[];
  homeCms: any;
  featuredTestimonials: any[];
  featuredArticles: any[];
  selectedVariantIdx: number;
  setSelectedVariantIdx: (idx: number) => void;
  navigateStage: (delta: number) => void;
  extraSectionRef: React.RefObject<HTMLDivElement | null>;
}

export default function ShowcaseStages({
  stage,
  direction,
  products,
  homeCms,
  featuredTestimonials,
  featuredArticles,
  selectedVariantIdx,
  setSelectedVariantIdx,
  navigateStage,
  extraSectionRef,
}: Props) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isShowcaseActive = stage >= 0 && stage < products.length;
  const isFooterSection = stage === products.length;
  const activeProduct = isShowcaseActive ? products[stage] : null;
  const activeVariant =
    activeProduct?.variants?.[selectedVariantIdx] || activeProduct?.variants?.[0];

  const statIcons = [Droplets, Leaf, ShieldCheck];
  const visionStats = homeCms.visionStats || [];

  if (!mounted) return null;

  return (
    <AnimatePresence mode="wait">
      {isShowcaseActive && activeProduct && activeVariant && (
        <motion.section
          key="product-showcase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pt-20 pb-5 sm:px-6 md:px-12 md:pt-24 md:pb-8"
        >
          <div className="grid flex-1 grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 z-20">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeProduct._id}-${activeVariant._id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-4"
                >
                  <span
                    style={{
                      borderColor: activeVariant.theme.accent,
                      color: activeVariant.theme.accent,
                    }}
                    className="inline-block rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest"
                  >
                    {activeProduct.material}
                  </span>

                  <h2 className="text-3xl font-black leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
                    {activeVariant.variantTitle || activeProduct.name}
                  </h2>

                  <p
                    style={{ color: activeVariant.theme.mutedText }}
                    className="max-w-md text-sm leading-relaxed md:text-base"
                  >
                    {activeVariant.variantNote || activeProduct.description}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => addToCart(activeProduct, activeVariant)}
                      style={{
                        backgroundColor: activeVariant.theme.buttonBg,
                        color: activeVariant.theme.buttonText,
                      }}
                      className="inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-xs font-bold uppercase tracking-wider shadow-md transition hover:scale-105 active:scale-95"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Add to Bag — ₹{activeProduct.price.toLocaleString('en-IN')}
                    </button>

                    <button
                      onClick={() => toggleWishlist(activeProduct)}
                      aria-label="Toggle Wishlist"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-current/25 transition hover:scale-105"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isInWishlist(activeProduct._id) ? 'fill-rose-500 text-rose-500' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="pt-2 flex items-center gap-6">
                    <Link
                      href={`/collection?category=${activeProduct.category}`}
                      style={{ color: activeVariant.theme.accent }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest hover:underline"
                    >
                      Explore More {activeProduct.categoryLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <Link
                      href={`/product/${activeProduct.slug}`}
                      className="text-xs font-semibold underline-offset-4 hover:underline opacity-75"
                    >
                      View Full Specs
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative lg:col-span-6 flex h-[190px] sm:h-[320px] md:h-[460px] items-center justify-center">
              <AnimatePresence initial={false} custom={direction} mode="popLayout">
                <motion.div
                  key={`${activeProduct._id}-${activeVariant._id}`}
                  custom={direction}
                  variants={arcVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute flex items-center justify-center"
                >
                  <Link href={`/product/${activeProduct.slug}`}>
                    <img
                      src={activeVariant.imageUrl}
                      alt={activeVariant.colorName}
                      draggable={false}
                      className="max-h-[180px] sm:max-h-[300px] md:max-h-[440px] w-auto cursor-pointer object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:scale-105"
                    />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="lg:col-span-1 flex lg:flex-col items-center justify-center gap-3 z-20">
              <button
                onClick={() => navigateStage(-1)}
                aria-label="Previous"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-current/20 backdrop-blur-sm transition hover:scale-110"
              >
                <ChevronUp className="h-5 w-5" />
              </button>

              <span className="text-xs font-mono opacity-75">
                0{stage + 1}/0{products.length}
              </span>

              <button
                onClick={() => navigateStage(1)}
                aria-label="Next"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-current/20 backdrop-blur-sm transition hover:scale-110"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-t border-current/10 pt-4">
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] opacity-70">
                Colors — <span className="opacity-100">{activeVariant.colorName}</span>
              </p>
              <div className="flex items-center gap-3">
                {activeProduct.variants.map((variant: any, idx: number) => (
                  <button
                    key={variant._id || idx}
                    onClick={() => setSelectedVariantIdx(idx)}
                    aria-label={`Select color ${variant.colorName}`}
                    style={{ backgroundColor: variant.colorHex }}
                    className={`h-8 w-8 rounded-full transition-all duration-300 ${
                      idx === selectedVariantIdx
                        ? 'ring-2 ring-current ring-offset-2 ring-offset-transparent scale-115'
                        : 'opacity-75 hover:opacity-100 hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-semibold">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span>
                {activeProduct.rating || 5}/5{' '}
                {activeProduct.reviewCount > 0
                  ? `(${activeProduct.reviewCount} Reviews)`
                  : '(Flagship Edition)'}
              </span>
              {stage === products.length - 1 && (
                <button
                  onClick={() => navigateStage(1)}
                  className="ml-3 rounded-full border border-current/25 px-3 py-1 text-[10px] font-bold uppercase tracking-widest hover:bg-current/10"
                >
                  Continue ↓
                </button>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {isFooterSection && (
        <motion.div
          ref={extraSectionRef}
          key="brand-sections"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.5 }}
          className="h-full w-full overflow-y-auto select-text"
        >
          <section className="mx-auto max-w-7xl px-6 pt-28 pb-20 md:px-12">
            {homeCms.announcementEnabled && homeCms.announcementText && (
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#132617] text-[#F7F5EE] px-5 py-3.5 text-xs">
                <span className="font-semibold">{homeCms.announcementText}</span>
                {homeCms.announcementLinkText && (
                  <Link
                    href={homeCms.announcementLinkHref || '/collection'}
                    className="font-black uppercase tracking-widest text-[#D4AF37] hover:underline"
                  >
                    {homeCms.announcementLinkText} →
                  </Link>
                )}
              </div>
            )}

            <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <button
                  onClick={() => navigateStage(-1)}
                  className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-black"
                >
                  <ChevronUp className="h-4 w-4" /> Back to Showcase
                </button>
                {homeCms.midBannerEyebrow && (
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#5A6344] mb-1">
                    {homeCms.midBannerEyebrow}
                  </p>
                )}
                <h2 className="text-3xl font-black tracking-tight md:text-5xl">
                  {homeCms.midBannerTitle || 'Curated by Silhouette'}
                </h2>
                {homeCms.midBannerSubtitle && (
                  <p className="mt-2 max-w-2xl text-sm text-neutral-600">
                    {homeCms.midBannerSubtitle}
                  </p>
                )}
              </div>
              <Link
                href="/collection"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:underline shrink-0"
              >
                View Entire Collection <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: 'Backpacks', slug: 'backpacks', img: '/images/backpack.png', bg: '#16171A', dark: true },
                { title: 'Travel Trunks', slug: 'travel-bags', img: '/images/suitcase.png', bg: '#D7E0EC', dark: false },
                { title: 'Satchels & Totes', slug: 'handbags', img: '/images/briefcase.png', bg: '#EFE1D3', dark: false },
                { title: 'Wallets & Carry', slug: 'wallets', img: '/images/wallet.png', bg: '#DCE6F2', dark: false },
              ].map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/collection?category=${cat.slug}`}
                  style={{ backgroundColor: cat.bg }}
                  className={`group flex h-80 flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-1.5 hover:shadow-xl ${
                    cat.dark ? 'text-[#F5F2EB]' : 'text-[#16171A]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-extrabold">{cat.title}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                  <div className="flex flex-1 items-center justify-center">
                    <img
                      src={cat.img}
                      alt={cat.title}
                      loading="lazy"
                      className="max-h-48 w-auto object-contain transition-transform duration-300 group-hover:scale-108"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="bg-[#EAE5DC] py-20 px-6 md:px-12">
            <div className="mx-auto max-w-7xl grid grid-cols-1 gap-12 lg:grid-cols-2 items-center">
              <div className="space-y-6">
                <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
                  {homeCms.visionEyebrow}
                </span>
                <h2 className="text-3xl font-black leading-tight md:text-5xl">
                  {homeCms.visionTitle}
                </h2>
                <p className="text-base leading-relaxed text-neutral-700">
                  {homeCms.visionDescription}
                </p>
                <Link
                  href="/know-leathers"
                  className="inline-flex items-center gap-2 rounded-full bg-[#16171A] px-7 py-4 text-xs font-bold uppercase tracking-widest text-white hover:bg-neutral-800"
                >
                  Explore Our Bio-Materials <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {visionStats.map((stat: any, idx: number) => {
                  const Icon = statIcons[idx % statIcons.length];
                  return (
                    <div key={idx} className="rounded-2xl bg-white p-6 shadow-xs">
                      <Icon className="h-6 w-6 text-[#5A6344] mb-4" />
                      <p className="text-2xl font-black">{stat.value}</p>
                      <p className="mt-1 text-xs text-neutral-500">{stat.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {featuredTestimonials.length > 0 && (
            <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
                    Collector Voices
                  </span>
                  <h2 className="mt-1 text-2xl md:text-4xl font-black">Carried With Purpose</h2>
                </div>
                <Link
                  href="/testimonials"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest hover:underline"
                >
                  All Reviews <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {featuredTestimonials.map((t) => (
                  <div
                    key={t._id}
                    className="rounded-3xl bg-white p-6 border border-black/10 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex gap-1 text-[#D4AF37]">
                        {Array.from({ length: t.rating || 5 }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="text-sm text-neutral-700 italic leading-relaxed">
                        “{t.quote}”
                      </p>
                    </div>
                    <div className="text-xs text-neutral-500 border-t border-black/5 pt-3">
                      <strong className="text-[#16171A]">{t.customerName}</strong>
                      {t.customerLocation ? ` · ${t.customerLocation}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {featuredArticles.length > 0 && (
            <section className="mx-auto max-w-7xl px-6 pb-20 md:px-12 space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
                    <BookOpen className="h-3.5 w-3.5" /> Journal &amp; Material Notes
                  </span>
                  <h2 className="mt-1 text-2xl md:text-4xl font-black">
                    Latest From the Atelier
                  </h2>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest hover:underline"
                >
                  Read All Essays <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {featuredArticles.map((art) => (
                  <Link
                    key={art._id}
                    href={`/blog/${art.slug}`}
                    className="group rounded-3xl bg-white p-6 border border-black/10 hover:border-[#132617]/40 transition space-y-3"
                  >
                    <span className="rounded-full bg-[#E6EBE0] text-[#132617] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      {art.category}
                    </span>
                    <h3 className="text-base font-black leading-snug group-hover:underline">
                      {art.title}
                    </h3>
                    <p className="text-xs text-neutral-600 line-clamp-2">{art.excerpt}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <Footer />
        </motion.div>
      )}
    </AnimatePresence>
  );
}