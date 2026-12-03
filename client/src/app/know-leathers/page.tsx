// client/src/app/know-leathers/page.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const LEATHERS = [
  {
    id: 'cactus',
    materialKey: 'cactus',
    name: 'Nopal Cactus Leather',
    origin: 'Zacatecas, Mexico (Reference)',
    waterSaved: '1,200L saved per bag',
    feel: 'Supple, naturally pebbled, breathable matte grain with textile backing',
    featuredProducts: [
      { name: 'Cognac Weekender Duffle', slug: 'cognac-weekender-duffle' },
      { name: 'Heritage Satchel Briefcase', slug: 'heritage-satchel-briefcase' },
      { name: 'Nopal Structured Tote', slug: 'nopal-structured-tote' },
    ],
    bg: '#EFE1D3',
  },
  {
    id: 'apple',
    materialKey: 'apple',
    name: 'Apple Skin Bio-Leather',
    origin: 'Bolzano, Northern Italy (Reference)',
    waterSaved: '85% lower CO₂ vs calfskin',
    feel: 'Structured, water-resistant, sleek semi-gloss composite finish',
    featuredProducts: [
      { name: 'Obsidian Flap Backpack', slug: 'obsidian-flap-backpack' },
      { name: 'Botanica Roll-Top Pack', slug: 'botanica-roll-top-pack' },
    ],
    bg: '#E2E8DA',
  },
  {
    id: 'pineapple',
    materialKey: 'pineapple',
    name: 'Piñatex & Cork Composite',
    origin: 'Philippines & Portugal (Reference)',
    waterSaved: 'Zero extra farmland required',
    feel: 'Lightweight, high-tensile woven pineapple leaf fibre + warm cork trim',
    featuredProducts: [
      { name: 'Voyager Trunk Trolley', slug: 'voyager-trunk-trolley' },
    ],
    bg: '#D7E0EC',
  },
  {
    id: 'corn',
    materialKey: 'corn',
    name: 'Corn Bio-Polyol Leather',
    origin: 'Non-GMO Corn By-Products (Reference)',
    waterSaved: 'PVC & heavy-metal free',
    feel: 'Ultra-smooth, abrasion-resistant precision grain',
    featuredProducts: [
      { name: 'Duo-Tone Bifold Wallet', slug: 'duo-tone-bifold-wallet' },
      { name: 'Passport & Card Sleeve', slug: 'passport-card-sleeve' },
    ],
    bg: '#F4EFE6',
  },
];

export default function KnowLeathersPage() {
  const [active, setActive] = useState(LEATHERS[0]);

  return (
    <div
      style={{ backgroundColor: active.bg }}
      className="min-h-screen flex flex-col justify-between text-[#16171A] transition-colors duration-500"
    >
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 pt-32 pb-24 px-6 md:px-12">
        <span className="text-xs font-bold uppercase tracking-[0.25em] opacity-70">
          K(NO)W Leathers — Material Science
        </span>
        <h1 className="mt-3 text-4xl font-black md:text-6xl">
          Say No to Animal Hide.
          <br />
          Know What You Carry.
        </h1>

        <div className="mt-10 flex flex-wrap gap-3">
          {LEATHERS.map((l) => (
            <button
              key={l.id}
              onClick={() => setActive(l)}
              className={`rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider transition ${
                active.id === l.id
                  ? 'bg-[#16171A] text-white'
                  : 'bg-white/70 hover:bg-white'
              }`}
            >
              {l.name}
            </button>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 rounded-3xl bg-white/85 p-8 md:grid-cols-2 md:p-12 shadow-lg backdrop-blur-sm">
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#5A6344]">
              Origin: {active.origin}
            </p>
            <h2 className="text-3xl font-black">{active.name}</h2>
            <p className="text-base text-neutral-600">{active.feel}</p>

            {/* Clickable Featured Products */}
            <div className="pt-1">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Featured In:
              </p>
              <div className="flex flex-wrap gap-2">
                {active.featuredProducts.map((fp) => (
                  <Link
                    key={fp.slug}
                    href={`/product/${fp.slug}`}
                    className="rounded-full border border-black/15 bg-white px-4 py-1.5 text-xs font-bold text-[#163C30] hover:bg-[#163C30] hover:text-white transition"
                  >
                    {fp.name} →
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <Link
                href={`/collection?material=${active.materialKey}`}
                className="inline-block rounded-full bg-[#16171A] px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-neutral-800 transition"
              >
                Shop This Material →
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl bg-[#16171A] p-8 text-[#F5F2EB]">
            <span className="text-xs uppercase tracking-widest text-[#D4AF37]">
              Eco-Impact Reference (Pending Supplier TDS)
            </span>
            <p className="mt-3 text-3xl font-black">{active.waterSaved}</p>
            <p className="mt-4 text-sm text-neutral-300">
              Free from toxic chromium tanning and heavy metals.
            </p>
            <p className="mt-4 text-[11px] text-neutral-400">
              *Note: Reference material figures shown for MVP demonstration until final supplier test reports are uploaded.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}