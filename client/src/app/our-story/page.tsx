// client/src/app/our-story/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, Compass, Users } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

const DEFAULT_ABOUT = {
  heroEyebrow: 'OUR STORY · EST. INDIA',
  heroTitle: 'Zero Animals. Zero Plastic Leather. Just Pure Botanical Craft.',
  heroSubtitle:
    'TEROVA partners with circular farms to transform prickly pear cactus, apple pomace, pineapple leaf fibers, and corn by-products into breathable, ultra-durable luxury carry goods.',
  storyParagraphs: [
    'Traditional tanneries consume vast freshwater reserves and rely on chromium salts, while conventional polyurethane synthetics peel within seasons.',
    'Today, TEROVA operates both as an in-house design studio and a rigorously audited multi-vendor marketplace built on verified component transparency.',
  ],
  achievements: [
    { metric: '85%', label: 'Lower Carbon Footprint', detail: 'Compared to animal calfskin tanning' },
    { metric: '100%', label: 'Zero Virgin PVC', detail: 'Full 4-layer component disclosure' },
    { metric: '5+ Yrs', label: 'Abrasion Endurance', detail: 'Engineered for monsoon & travel' },
  ],
  milestones: [
    {
      year: '2024',
      title: 'Botanical Substrate R&D',
      description: 'Tested 19 plant-based bio-leathers across humidity and flex cycles.',
    },
    {
      year: '2025',
      title: 'Anti-Greenwashing Standard',
      description: 'Introduced full exterior, backing, lining, and hardware transparency.',
    },
    {
      year: '2026',
      title: 'TEROVA Multi-Vendor Ecosystem',
      description: 'Expanded into a vetted marketplace uniting India’s finest plant-based artisans.',
    },
  ],
  team: [],
};

export default function OurStoryPage() {
  const [about, setAbout] = useState<any>(DEFAULT_ABOUT);

  useEffect(() => {
    apiFetch<{ siteContent: any }>('/cms/site')
      .then((res) => {
        if (res.siteContent?.about) setAbout(res.siteContent.about);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-16">
        {/* Hero */}
        <section className="max-w-4xl space-y-6">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
            {about.heroEyebrow}
          </span>
          <h1 className="text-4xl font-black leading-tight md:text-6xl text-[#132617]">
            {about.heroTitle}
          </h1>
          <p className="text-lg leading-relaxed text-neutral-600">{about.heroSubtitle}</p>
          <div className="space-y-4 text-base text-neutral-700 leading-relaxed pt-2">
            {(about.storyParagraphs || []).map((p: string, idx: number) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </section>

        {/* Achievements */}
        {(about.achievements || []).length > 0 && (
          <section className="space-y-5">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
              <Award className="h-4 w-4" /> Impact &amp; Milestones
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {about.achievements.map((ach: any, idx: number) => (
                <div key={idx} className="rounded-3xl bg-white p-6 border border-black/10 shadow-2xs">
                  <h3 className="text-3xl font-black text-[#132617]">{ach.metric}</h3>
                  <p className="mt-2 text-sm font-bold">{ach.label}</p>
                  {ach.detail && <p className="mt-1 text-xs text-neutral-500">{ach.detail}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Journey Timeline */}
        {(about.milestones || []).length > 0 && (
          <section className="rounded-3xl bg-[#132617] text-[#F7F5EE] p-8 md:p-12 space-y-8">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#D4AF37]">
              <Compass className="h-4 w-4" /> Our Journey
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {about.milestones.map((m: any, idx: number) => (
                <div key={idx} className="rounded-2xl bg-white/5 border border-white/10 p-6 space-y-2">
                  <span className="text-xs font-black tracking-widest text-[#D4AF37]">{m.year}</span>
                  <h3 className="text-lg font-black">{m.title}</h3>
                  <p className="text-xs text-neutral-300 leading-relaxed">{m.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Team */}
        {(about.team || []).length > 0 && (
          <section className="space-y-6">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
              <Users className="h-4 w-4" /> The Atelier Team
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {about.team.map((member: any, idx: number) => (
                <div key={idx} className="rounded-3xl bg-white p-6 border border-black/10 space-y-4">
                  {member.imageUrl ? (
                    <img
                      src={member.imageUrl}
                      alt={member.name}
                      className="h-20 w-20 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#132617] text-[#D4AF37] text-xl font-black">
                      {member.name?.[0] || 'T'}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-black">{member.name}</h3>
                    <p className="text-xs font-bold text-[#5A6344]">{member.role}</p>
                    <p className="mt-2 text-xs text-neutral-600 leading-relaxed">{member.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CTAs */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            href="/collection"
            className="inline-block rounded-full bg-[#132617] px-8 py-4 text-xs font-bold uppercase tracking-widest text-[#F7F5EE] hover:opacity-90 transition"
          >
            Explore the Collection
          </Link>
          <Link
            href="/vendor"
            className="inline-block rounded-full border border-black/20 bg-white px-8 py-4 text-xs font-bold uppercase tracking-widest text-[#132617] hover:bg-neutral-50 transition"
          >
            Partner / Sell With Us →
          </Link>
          <Link
            href="/careers"
            className="inline-block rounded-full border border-black/20 bg-white px-8 py-4 text-xs font-bold uppercase tracking-widest text-[#132617] hover:bg-neutral-50 transition"
          >
            Open Roles →
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}