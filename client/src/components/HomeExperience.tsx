// client/src/components/HomeExperience.tsx
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  ChevronUp,
  ChevronDown,
  ArrowRight,
  ShoppingBag,
  Heart,
  Star,
  ArrowDown,
  Leaf,
  Droplets,
  ShieldCheck,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { apiFetch } from '@/services/api';
import { PRODUCTS } from '@/data/products';
import { useStore } from '@/context/StoreContext';
import Navbar from './Navbar';
import Preloader from './Preloader';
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
    transition: {
      type: 'spring' as const,
      stiffness: 105,
      damping: 18,
      mass: 0.9,
    },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -400 : 400,
    y: direction > 0 ? 320 : -280,
    rotate: direction > 0 ? -20 : 20,
    scale: 0.72,
    opacity: 0,
    transition: {
      duration: 0.45,
      ease: [0.32, 0.72, 0, 1] as const,
    },
  }),
};

const DEFAULT_HOME_CMS = {
  announcementEnabled: true,
  announcementText:
    'Complimentary Express Shipping above ₹999 · Use code EARTH10 for 10% off your first carry',
  announcementLinkText: 'Explore Collection',
  announcementLinkHref: '/collection',
  heroEyebrow: 'Cactus · Apple · Pineapple Leather',
  heroHeadline: 'Luxury Grown From Earth.',
  heroItalicAccent: 'Crafted to Outlast.',
  heroSubheadline:
    'Plant-based bio-leather backpacks, travel trunks, satchels, and everyday carry designed for modern movement—with transparent material craft.',
  heroPrimaryCtaLabel: 'Shop Collection',
  heroPrimaryCtaHref: '/collection',
  heroSecondaryCtaLabel: 'Our Materials',
  heroSecondaryCtaHref: '/know-leathers',
  visionEyebrow: 'K(NO)W Leathers',
  visionTitle: 'Real Leather Feel. Zero Animal Harm. Zero PVC.',
  visionDescription:
    'Most “vegan” bags are fossil-fuel plastic. We partner with regenerative farms to transform cactus, apple pomace, pineapple fibers, and cork into heirloom-grade carry.',
  visionStats: [
    { value: '1,200L', label: 'Water saved per travel bag' },
    { value: '85%', label: 'Lower CO₂ vs animal hide' },
    { value: '5 Yrs', label: 'Hardware & leather warranty' },
  ],
  midBannerEyebrow: 'CURATED MULTI-VENDOR ATELIER',
  midBannerTitle: 'Curated by Silhouette',
  midBannerSubtitle:
    'Independent plant-based artisans and flagship TEROVA silhouettes united under one uncompromising material standard.',
};

const buildLocalShowcase = () =>
  PRODUCTS.slice(0, 5).map((p) => ({
    ...p,
    _id: p.id,
    reviewCount: 0,
    variants: [
      {
        _id: `${p.id}-v1`,
        colorName: p.colorName,
        variantTitle: p.name,
        variantNote: p.description,
        colorHex: p.colorHex,
        imageUrl: p.image,
        stock: 15,
        theme: p.theme,
      },
      {
        _id: `${p.id}-v2`,
        colorName: 'Sage Moss',
        variantTitle: `${p.name} — Sage`,
        variantNote: 'Botanical olive-sage plant leather edition.',
        colorHex: '#556347',
        imageUrl: p.image,
        stock: 12,
        theme: {
          bg: '#E2E8DA',
          text: '#1F2918',
          mutedText: '#4F5E45',
          accent: '#3F5230',
          buttonBg: '#1F2918',
          buttonText: '#E2E8DA',
          isDark: false,
        },
      },
      {
        _id: `${p.id}-v3`,
        colorName: 'Bordeaux Wine',
        variantTitle: `${p.name} — Bordeaux`,
        variantNote: 'Deep fermented-grape burgundy bio-leather.',
        colorHex: '#63262E',
        imageUrl: p.image,
        stock: 8,
        theme: {
          bg: '#321419',
          text: '#F8ECEE',
          mutedText: '#CEAEB3',
          accent: '#E3A1AB',
          buttonBg: '#F8ECEE',
          buttonText: '#321419',
          isDark: true,
        },
      },
    ],
  }));

export default function HomeExperience() {
  const [loadingDone, setLoadingDone] = useState(false);
  const [products, setProducts] = useState<any[]>(buildLocalShowcase);
  const [homeCms, setHomeCms] = useState<any>(DEFAULT_HOME_CMS);
  const [featuredTestimonials, setFeaturedTestimonials] = useState<any[]>([]);
  const [featuredArticles, setFeaturedArticles] = useState<any[]>([]);

  // stage: -1 = Botanical Arch Hero, 0..4 = 5 Showcase Products, 5 = Sections + Footer
  const [stage, setStage] = useState<number>(-1);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);

  const lastScrollTime = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const extraSectionRef = useRef<HTMLDivElement>(null);

  const { addToCart, toggleWishlist, isInWishlist } = useStore();

  useEffect(() => {
    Promise.all([
      apiFetch<{ products: any[] }>('/products?showcase=true').catch(() => null),
      apiFetch<{ siteContent: any }>('/cms/site').catch(() => null),
      apiFetch<{ testimonials: any[] }>('/cms/testimonials?featured=true').catch(() => null),
      apiFetch<{ articles: any[] }>('/cms/articles?featured=true').catch(() => null),
    ]).then(([prodRes, siteRes, testRes, artRes]) => {
      if (prodRes?.products && prodRes.products.length >= 2) {
        setProducts(prodRes.products);
      }
      if (siteRes?.siteContent?.home) {
        setHomeCms((prev: any) => ({ ...prev, ...siteRes.siteContent.home }));
      }
      if (testRes?.testimonials) {
        setFeaturedTestimonials(testRes.testimonials.slice(0, 3));
      }
      if (artRes?.articles) {
        setFeaturedArticles(artRes.articles.slice(0, 3));
      }
    });
  }, []);

  const isShowcaseActive = stage >= 0 && stage < products.length;
  const isFooterSection = stage === products.length;

  const activeProduct = isShowcaseActive ? products[stage] : null;
  const activeVariant =
    activeProduct?.variants?.[selectedVariantIdx] || activeProduct?.variants?.[0];

  const featuredHeroProduct = products[0];
  const featuredHeroImage =
    featuredHeroProduct?.variants?.[0]?.imageUrl || '/images/backpack.png';

  const activeBg = isShowcaseActive
    ? activeVariant?.theme?.bg || '#16171A'
    : '#F5F3EC';
  const activeText = isShowcaseActive
    ? activeVariant?.theme?.text || '#F5F2EB'
    : '#1D221B';

  const navigateStage = useCallback(
    (delta: number) => {
      setStage((prev) => {
        const next = prev + delta;
        if (next < -1 || next > products.length) return prev;
        setDirection(delta);
        setSelectedVariantIdx(0);
        return next;
      });
    },
    [products.length]
  );

  // Mouse wheel snap-scroll controller
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!loadingDone) {
        e.preventDefault();
        return;
      }

      if (stage === products.length) {
        const scrollTop = extraSectionRef.current?.scrollTop ?? 0;
        if (e.deltaY < 0 && scrollTop <= 2) {
          e.preventDefault();
          const now = Date.now();
          if (now - lastScrollTime.current < 700) return;
          lastScrollTime.current = now;
          navigateStage(-1);
        }
        return;
      }

      e.preventDefault();
      const now = Date.now();
      if (now - lastScrollTime.current < 700) return;

      if (Math.abs(e.deltaY) > 18) {
        lastScrollTime.current = now;
        navigateStage(e.deltaY > 0 ? 1 : -1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [loadingDone, stage, products.length, navigateStage]);

  // Keyboard Arrow Support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!loadingDone) return;
      if (stage === products.length) {
        const scrollTop = extraSectionRef.current?.scrollTop ?? 0;
        if (e.key === 'ArrowUp' && scrollTop <= 2) navigateStage(-1);
        return;
      }
      if (e.key === 'ArrowDown') navigateStage(1);
      if (e.key === 'ArrowUp') navigateStage(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [loadingDone, stage, products.length, navigateStage]);

  const statIcons = [Droplets, Leaf, ShieldCheck];
  const visionStats =
    homeCms.visionStats?.length > 0 ? homeCms.visionStats : DEFAULT_HOME_CMS.visionStats;

  return (
    <>
      {!loadingDone && <Preloader onComplete={() => setLoadingDone(true)} />}

      <motion.main
        animate={{ backgroundColor: activeBg, color: activeText }}
        transition={{ duration: 0.7, ease: 'easeInOut' }}
        onTouchStart={(e) => (touchStartY.current = e.touches[0].clientY)}
        onTouchEnd={(e) => {
          const diff = touchStartY.current - e.changedTouches[0].clientY;
          if (stage === products.length) {
            const scrollTop = extraSectionRef.current?.scrollTop ?? 0;
            if (diff < -45 && scrollTop <= 2) navigateStage(-1);
            return;
          }
          if (Math.abs(diff) > 45) navigateStage(diff > 0 ? 1 : -1);
        }}
        className="relative h-[100dvh] w-full overflow-hidden select-none"
      >
        <Navbar
          transparentMode={isShowcaseActive}
          isDarkTheme={activeVariant?.theme?.isDark ?? false}
        />

        <AnimatePresence mode="wait">
          {/* ============================================================== */}
          {/* STAGE -1: BOTANICAL ARCH EDITORIAL HERO (CMS-DRIVEN) */}
          {/* ============================================================== */}
          {stage === -1 && (
            <motion.section
              key="intro-hero"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.55 }}
className="relative flex h-full w-full items-center overflow-x-hidden overflow-y-auto bg-gradient-to-br from-[#F7F5EE] via-[#F2F0E6] to-[#DDE4D3]"            >
              {/* Watercolor Leaf Bunch — Top Left Corner */}
              <img
                src="/images/leaf-top-left.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-0 h-44 w-auto mix-blend-multiply opacity-90 sm:h-60 md:h-72 lg:h-88"
              />

              {/* Watercolor Leaf Branch — Right Side Frame */}
              <img
                src="/images/leaf-branch.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 -right-4 z-0 h-64 w-auto mix-blend-multiply opacity-80 sm:h-80 md:h-[420px] lg:h-[500px]"
              />

              {/* Bottom Curved Olive-Sage Wave */}
              <svg
                viewBox="0 0 1440 220"
                preserveAspectRatio="none"
                className="pointer-events-none absolute bottom-0 left-0 right-0 h-28 w-full md:h-36"
              >
                <path
                  d="M0,120 C260,30 560,210 920,145 C1180,98 1340,120 1440,140 L1440,220 L0,220 Z"
                  fill="#8C9E78"
                  fillOpacity="0.45"
                />
                <path
                  d="M0,150 C320,85 620,225 1020,155 C1240,115 1370,135 1440,155"
                  fill="none"
                  stroke="#6A7C57"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />
              </svg>

              {/* 2-Column Hero Grid */}
              <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 pt-20 pb-10 md:px-12 lg:grid-cols-12">
                {/* Left Column: Editorial Headline & Buttons */}
                <div className="lg:col-span-6 flex flex-col items-start text-left">
                  <span className="mb-4 inline-flex items-center rounded-full border border-[#8E9B82]/50 bg-[#F7F5EE]/80 px-4 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#47543B]">
                    {homeCms.heroEyebrow}
                  </span>

                  <h1 className="text-3xl font-black leading-[1.08] tracking-tight text-[#252A22] sm:text-4xl xl:text-[46px]">
                    {homeCms.heroHeadline}
                    <br />
                    <span
                      style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                      className="italic font-normal text-[#4F5E3F] text-[1.08em]"
                    >
                      {homeCms.heroItalicAccent}
                    </span>
                  </h1>

                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#585E53] md:text-base">
                    {homeCms.heroSubheadline}
                  </p>

                  {homeCms.announcementEnabled && homeCms.announcementText && (
                    <Link
                      href={homeCms.announcementLinkHref || '/collection'}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#132617]/8 border border-[#132617]/15 px-3.5 py-1.5 text-[11px] font-semibold text-[#132617] hover:bg-[#132617]/12 transition"
                    >
                      <Sparkles className="h-3 w-3 text-[#8C6D1F] shrink-0" />
                      <span className="line-clamp-1">{homeCms.announcementText}</span>
                    </Link>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-3.5">
                    <Link
                      href={homeCms.heroPrimaryCtaHref || '/collection'}
                      className="rounded-full bg-[#334029] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F7F5EE] shadow-md transition hover:bg-[#25301D] hover:scale-105"
                    >
                      {homeCms.heroPrimaryCtaLabel || 'Shop Collection'}
                    </Link>

                    <Link
                      href={homeCms.heroSecondaryCtaHref || '/know-leathers'}
                      className="rounded-full border border-[#8B967E] bg-white/40 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#2B3325] backdrop-blur-xs transition hover:bg-white/75"
                    >
                      {homeCms.heroSecondaryCtaLabel || 'Our Materials'}
                    </Link>
                  </div>

                  <button
                    onClick={() => navigateStage(1)}
                    className="mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#4F5E3F] hover:text-[#252A22] transition"
                  >
                    <span>Scroll to Preview Collection</span>
                    <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
                  </button>
                </div>

                {/* Right Column: Studio Arch Frame */}
                <div className="lg:col-span-4 relative flex items-center justify-center">
                  <div className="relative flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => navigateStage(1)}
                      aria-label="Preview featured collection in showcase"
                      className="relative block bg-transparent text-left h-[290px] w-[220px] sm:h-[370px] sm:w-[285px] md:h-[420px] md:w-[330px] cursor-pointer rounded-t-full border border-[#7E8D6F] p-2.5 transition-transform duration-500 hover:scale-[1.015] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#334029]"
                    >
                      <span className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden rounded-t-full bg-gradient-to-b from-[#EDE6DA] via-[#E4DCCE] to-[#CFC4B2] shadow-inner">
                        <span className="pointer-events-none absolute -top-10 -left-10 h-64 w-64 rotate-45 bg-white/30 blur-2xl" />

                        <img
                          src={featuredHeroImage}
                          alt={featuredHeroProduct?.name || 'Featured Bio-Leather Carry'}
                          draggable={false}
                          className="relative z-10 mb-4 max-h-[175px] sm:max-h-[220px] md:max-h-[255px] w-auto object-contain drop-shadow-[0_20px_22px_rgba(30,32,25,0.25)] transition-transform duration-500 hover:scale-105"
                        />

                        <span className="block h-12 sm:h-14 w-full bg-gradient-to-b from-[#DDD3C3] to-[#C2B6A3] border-t border-white/40" />
                      </span>
                    </button>

                    <button
                      onClick={() => navigateStage(1)}
                      className="absolute -bottom-3 -left-4 sm:-left-8 z-20 w-36 sm:w-44 rounded-t-full rounded-b-2xl border border-white/75 bg-[#F6F4ED]/88 px-4 pt-6 pb-4 text-center shadow-[0_14px_30px_rgba(22,28,20,0.12)] backdrop-blur-md transition hover:scale-105"
                    >
                      <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#68725E]">
                        Featured:
                      </span>
                      <span className="mt-1 block text-[11px] sm:text-xs font-black uppercase leading-snug text-[#252A22]">
                        {featuredHeroProduct?.name || 'Obsidian Flap Backpack'}
                      </span>
                      <span className="mt-1 block text-[9px] font-semibold uppercase tracking-wider text-[#5A6344]">
                        {featuredHeroProduct?.material || 'Bio-Leather'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* ============================================================== */}
          {/* STAGE 0..4: PRODUCT ARC SHOWCASE WITH COLOR SWATCHES */}
          {/* ============================================================== */}
          {isShowcaseActive && activeProduct && activeVariant && (
            <motion.section
              key="product-showcase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto flex h-full max-w-7xl flex-col justify-between px-4 pt-20 pb-5 sm:px-6 md:px-12 md:pt-24 md:pb-8"
            >
              <div className="grid flex-1 grid-cols-1 items-center gap-6 lg:grid-cols-12">
                {/* Left Column: Dynamic Product + Variant Details */}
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
                              isInWishlist(activeProduct._id)
                                ? 'fill-rose-500 text-rose-500'
                                : ''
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

                {/* Center Column: Floating Arc Product Image */}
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

                {/* Right Column: Up/Down Navigation Controls */}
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

              {/* Bottom Bar: Interactive Color Swatches & Rating */}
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
                   {activeProduct.reviewCount > 0 ? `(${activeProduct.reviewCount} Reviews)` : '(Flagship Edition)'}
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

          {/* ============================================================== */}
          {/* STAGE 5: EXPANDED EDITORIAL SECTIONS + BRAND FOOTER (CMS-DRIVEN) */}
          {/* ============================================================== */}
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
                          className="max-h-48 w-auto object-contain transition-transform duration-300 group-hover:scale-108"
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>

              {/* VISION / MANIFESTO SECTION (CMS-DRIVEN) */}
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

              {/* FEATURED COLLECTOR REVIEWS (FROM CMS) */}
              {featuredTestimonials.length > 0 && (
                <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 space-y-8">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
                        Collector Voices
                      </span>
                      <h2 className="mt-1 text-2xl md:text-4xl font-black">
                        Carried With Purpose
                      </h2>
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

              {/* FEATURED JOURNAL INSIGHTS (FROM CMS) */}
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
      </motion.main>
    </>
  );
}