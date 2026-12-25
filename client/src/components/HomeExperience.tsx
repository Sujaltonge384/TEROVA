// client/src/components/HomeExperience.tsx
'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { ArrowDown, Sparkles } from 'lucide-react';
import { apiFetch } from '@/services/api';
import Navbar from './Navbar';
import Preloader from './Preloader';

const ShowcaseStages = dynamic(() => import('./ShowcaseStages'), { ssr: false });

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

export default function HomeExperience() {
  const [loadingDone, setLoadingDone] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [homeCms, setHomeCms] = useState<any>(DEFAULT_HOME_CMS);
  const [featuredTestimonials, setFeaturedTestimonials] = useState<any[]>([]);
  const [featuredArticles, setFeaturedArticles] = useState<any[]>([]);

  const [stage, setStage] = useState<number>(-1);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [dataLoaded, setDataLoaded] = useState(false);

  const lastScrollTime = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const extraSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('TRV_preloader_shown')) {
        setLoadingDone(true);
      }
    } catch {
      // Ignore storage access errors in restricted browsers
    }
  }, []);

  const handlePreloaderDone = useCallback(() => {
    try {
      sessionStorage.setItem('TRV_preloader_shown', '1');
    } catch {
      // Ignore storage access errors
    }
    setLoadingDone(true);
  }, []);

  const loadRemoteData = useCallback(() => {
    if (dataLoaded) return;
    setDataLoaded(true);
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
  }, [dataLoaded]);

  // Load CMS & showcase products well after initial Hero paint/TBT window
  useEffect(() => {
    const timer = setTimeout(loadRemoteData, 2500);
    return () => clearTimeout(timer);
  }, [loadRemoteData]);

  const totalProducts = products.length || 5;
  const isShowcaseActive = stage >= 0 && stage < products.length;
  const activeProduct = isShowcaseActive ? products[stage] : null;
  const activeVariant =
    activeProduct?.variants?.[selectedVariantIdx] || activeProduct?.variants?.[0];

  const featuredHeroProduct = products[0];

  const activeBg = isShowcaseActive
    ? activeVariant?.theme?.bg || '#16171A'
    : '#F5F3EC';
  const activeText = isShowcaseActive
    ? activeVariant?.theme?.text || '#F5F2EB'
    : '#1D221B';

  const navigateStage = useCallback(
    (delta: number) => {
      loadRemoteData();
      setStage((prev) => {
        const next = prev + delta;
        if (next < -1 || next > totalProducts) return prev;
        setDirection(delta);
        setSelectedVariantIdx(0);
        return next;
      });
    },
    [totalProducts, loadRemoteData]
  );

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!loadingDone) {
        e.preventDefault();
        return;
      }
      if (stage === products.length && products.length > 0) {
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!loadingDone) return;
      if (stage === products.length && products.length > 0) {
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

  return (
    <main
      style={{ backgroundColor: activeBg, color: activeText }}
      onTouchStart={(e) => (touchStartY.current = e.touches[0].clientY)}
      onTouchEnd={(e) => {
        if (!loadingDone) return;
        const diff = touchStartY.current - e.changedTouches[0].clientY;
        if (stage === products.length && products.length > 0) {
          const scrollTop = extraSectionRef.current?.scrollTop ?? 0;
          if (diff < -45 && scrollTop <= 2) navigateStage(-1);
          return;
        }
        if (Math.abs(diff) > 45) navigateStage(diff > 0 ? 1 : -1);
      }}
      className="relative h-[100dvh] w-full overflow-hidden select-none transition-colors duration-700 ease-in-out"
    >
      {!loadingDone && <Preloader onComplete={handlePreloaderDone} />}

      <Navbar
        transparentMode={isShowcaseActive}
        isDarkTheme={activeVariant?.theme?.isDark ?? false}
      />

      {/* STAGE -1: ZERO-FRAMER, OPTIMIZED NEXT/IMAGE HERO */}
      {stage === -1 && (
        <section className="relative flex h-full w-full items-start lg:items-center overflow-x-hidden overflow-y-auto bg-gradient-to-br from-[#F7F5EE] via-[#F2F0E6] to-[#DDE4D3]">
          <Image
            src="/images/leaf-top-left.jpg"
            alt=""
            aria-hidden="true"
            width={360}
            height={360}
            sizes="(max-width: 640px) 180px, 320px"
            quality={70}
            className="pointer-events-none absolute top-0 left-0 z-0 h-44 w-auto mix-blend-multiply opacity-90 sm:h-60 md:h-72 lg:h-88"
          />

          <Image
            src="/images/leaf-branch.jpg"
            alt=""
            aria-hidden="true"
            width={420}
            height={500}
            sizes="(max-width: 640px) 220px, 420px"
            quality={70}
            className="pointer-events-none absolute -top-4 -right-4 z-0 h-64 w-auto mix-blend-multiply opacity-80 sm:h-80 md:h-[420px] lg:h-[500px]"
          />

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

          <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 pt-20 pb-10 md:px-12 lg:grid-cols-12">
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

                    <Image
                      src="/images/backpack.png"
                      alt="Obsidian Flap Backpack — Plant-Based Leather"
                      width={260}
                      height={260}
                      priority
                      sizes="(max-width: 640px) 175px, (max-width: 768px) 220px, 260px"
                      quality={80}
                      draggable={false}
                      className="relative z-10 mb-4 max-h-[175px] sm:max-h-[220px] md:max-h-[255px] w-auto object-contain drop-shadow-[0_20px_22px_rgba(30,32,25,0.25)] transition-transform duration-500 hover:scale-105"
                    />

                    <span className="block h-12 sm:h-14 w-full bg-gradient-to-b from-[#DDD3C3] to-[#C2B6A3] border-t border-white/40" />
                  </span>
                </button>

                <button
                  onClick={() => navigateStage(1)}
                  className="absolute -bottom-3 -left-2 sm:-left-8 z-20 w-36 sm:w-44 rounded-t-full rounded-b-2xl border border-white/75 bg-[#F6F4ED]/88 px-4 pt-6 pb-4 text-center shadow-[0_14px_30px_rgba(22,28,20,0.12)] backdrop-blur-md transition hover:scale-105"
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
        </section>
      )}

      {/* STAGES 0..5: FRAMER MOTION & FOOTER LAZY-LOADED ONLY WHEN SCROLLED */}
      {stage >= 0 && products.length > 0 && (
        <ShowcaseStages
          stage={stage}
          direction={direction}
          products={products}
          homeCms={homeCms}
          featuredTestimonials={featuredTestimonials}
          featuredArticles={featuredArticles}
          selectedVariantIdx={selectedVariantIdx}
          setSelectedVariantIdx={setSelectedVariantIdx}
          navigateStage={navigateStage}
          extraSectionRef={extraSectionRef}
        />
      )}
    </main>
  );
}