// client/src/app/our-story/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe,
  Layers,
  Leaf,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

const DEFAULT_ABOUT = {
  heroEyebrow: 'COMPANY INTRODUCTION · EST. INDIA',
  heroTitle: 'Replacing Animal Hide Without Compromising Heritage.',
  heroSubtitle:
    'TEROVA is an Indian plant-based alternative leather D2C studio and audited multi-vendor marketplace—engineering architectural backpacks, travel trunks, satchels, and wallets from Nopal Cactus, Apple Skin, Piñatex & Cork.',
  storyParagraphs: [
    'Conventional animal leather tanning consumes massive freshwater reserves and relies on toxic chromium salts, while typical "vegan" PU bags peel and shed microplastics within seasons. TEROVA was founded to build a genuinely durable third path.',
    'From humble material trials in 2024 to our multi-vendor marketplace in 2026, we unite agricultural bio-innovators and skilled Indian workshops under one strict anti-greenwashing standard.',
  ],
  mission:
    'To replace animal hides and virgin PVC synthetics with verifiable, monsoon-resilient plant-based leathers—backed by honest 4-layer component disclosure on every single piece.',
  vision:
    'To build India’s most trusted circular carry ecosystem where timeless luxury aesthetics, regenerative farm livelihoods, and zero-greenwashing ethics coexist by default.',
  coreValues: [
    {
      title: 'Radical Material Honesty',
      description:
        'Aligned with CCPA Anti-Greenwashing Guidelines, every listing separates exterior bio-skin from backing, lining, and hardware.',
    },
    {
      title: 'Zero Animal Harm & Zero PVC',
      description:
        '100% cruelty-free carry goods strictly banning animal leather and virgin PVC across all house and partner brands.',
    },
    {
      title: 'Crafted to Outlast',
      description:
        'Abrasion-tested bio-substrates and solid cast hardware engineered for 5+ years of daily travel and humid commutes.',
    },
    {
      title: 'Circular Artisan Empowerment',
      description:
        'We onboard vetted plant-based craft studios with transparent KYC, digital storefronts, and fair commission settlements.',
    },
  ],
  whatWeDo: [
    {
      tag: 'D2C Atelier',
      title: 'Flagship Botanical Carry Goods',
      description:
        'Architecturally structured backpacks, weekender trunks, work totes, and sky-blue card sleeves tailored for modern movement.',
    },
    {
      tag: 'Marketplace',
      title: 'Audited Multi-Vendor Platform',
      description:
        'A curated digital home for independent vegan-leather brands verified for material authenticity, GST/PAN KYC, and fulfilment SLAs.',
    },
    {
      tag: 'B2B & Corporate',
      title: 'Bespoke Conscious Gifting',
      description:
        'Small-batch custom laptop sleeves, passport folios, and conference carry kits for ESG-focused organizations.',
    },
  ],
  uspPoints: [
    {
      title: '4-Layer Component Transparency',
      description:
        'Full disclosure of Exterior, Backing Textile, Interior Lining, and Hardware—no hidden synthetic blends.',
    },
    {
      title: 'Monsoon & Humidity Screened',
      description:
        'Substrates tested specifically against hydrolysis, flexing, and tropical Indian weather conditions.',
    },
    {
      title: 'Agricultural By-Product Feedstocks',
      description:
        'Crafted from pruned Nopal cactus paddles, juiced apple pomace, pineapple leaf fibers, corn, and cork.',
    },
    {
      title: 'End-to-End Accountability',
      description:
        'Protected by Razorpay verified payments, GST invoicing, 14-day RMA returns, and dedicated concierge care.',
    },
  ],
  milestones: [
    {
      year: '2024',
      title: 'Material R&D & Prototype Atelier',
      description:
        'Screened 19 plant-based substrates across Indian humidity before selecting Nopal Cactus, Apple Skin, and Cork-Piñatex blends.',
    },
    {
      year: '2025',
      title: 'Anti-Greenwashing Component Ledger',
      description:
        'Introduced mandatory exterior, backing, lining, and hardware disclosure across every product detail page.',
    },
    {
      year: '2026',
      title: 'TEROVA Rebrand & Multi-Vendor Launch',
      description:
        'Expanded into a full D2C & vetted artisan platform with live traceability, PWA, and native Android support.',
    },
  ],
  achievements: [
    { metric: '85%', label: 'Lower CO₂ Footprint', detail: 'Compared to animal calfskin tanning' },
    { metric: '100%', label: 'Component Disclosure', detail: 'Zero hidden virgin PVC' },
    { metric: '1,200L', label: 'Water Saved Per Trunk', detail: 'Rain-fed & circular feedstocks' },
    { metric: '5+ Yrs', label: 'Design Endurance', detail: 'Abrasion-tested daily carry' },
  ],
  certifications: [
    'PETA-Approved Vegan Standards',
    'CCPA Anti-Greenwashing Guidelines Aligned',
    'DPDP Act 2023 Data Privacy Compliant',
    'USDA Bio-Based Supplier Network',
  ],
  team: [
    {
      name: 'TEROVA Founding Studio',
      role: 'Creative Direction & Pattern Architecture',
      bio: 'Leads silhouette engineering, hardware ergonomics, and botanical material curation.',
      imageUrl: '',
      linkedinUrl: '',
    },
    {
      name: 'Material Research Desk',
      role: 'Substrate Testing & Vendor Audits',
      bio: 'Oversees supplier certifications, abrasion screening, and marketplace KYC verification.',
      imageUrl: '',
      linkedinUrl: '',
    },
    {
      name: 'Client Care & Operations',
      role: 'Fulfilment, Repairs & Circularity',
      bio: 'Manages pan-India dispatch, 14-day RMA support, and hardware longevity servicing.',
      imageUrl: '',
      linkedinUrl: '',
    },
  ],
  businessApproach: [
    {
      step: '01',
      title: 'Material Verification First',
      description:
        'Before any sketch is cut, supplier spec sheets and flex/peel endurance are audited against our anti-greenwashing benchmark.',
    },
    {
      step: '02',
      title: 'Small-Batch Precision Craft',
      description:
        'Partner workshops craft measured small runs with reinforced stress stitching and cotton dust-bag packaging to curb waste.',
    },
    {
      step: '03',
      title: 'Customer-Centric Ownership',
      description:
        'Backed by GST invoices, real-time shipment tracking, 48-hour support SLAs, and transparent care guides.',
    },
  ],
  futureGoals: [
    'Launch a dedicated Circular Repair & Refurbish Atelier for hardware replacement and edge re-sealing.',
    'Expand 100% plastic-free MIRUM and next-generation mycelium agricultural leather capsules.',
    'Scale audited marketplace partnerships to 50+ regional Indian craft studios and conscious hospitality clients.',
  ],
  ctaTitle: "Let's Build Something Great Together.",
  ctaSubtitle:
    'Explore our botanical leather collection, apply as an audited marketplace maker, or partner with us for conscious corporate gifting.',
};

export default function OurStoryPage() {
  const [about, setAbout] = useState<any>(DEFAULT_ABOUT);
  const [partners, setPartners] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      apiFetch<{ siteContent: any }>('/cms/site').catch(() => null),
      apiFetch<{ partners: any[] }>('/cms/partners').catch(() => null),
    ]).then(([siteRes, partnerRes]) => {
      if (siteRes?.siteContent?.about) {
        const cmsAbout = siteRes.siteContent.about;
        setAbout({
          ...DEFAULT_ABOUT,
          ...cmsAbout,
          storyParagraphs:
            cmsAbout.storyParagraphs?.length > 0
              ? cmsAbout.storyParagraphs
              : DEFAULT_ABOUT.storyParagraphs,
          coreValues:
            cmsAbout.coreValues?.length > 0 ? cmsAbout.coreValues : DEFAULT_ABOUT.coreValues,
          whatWeDo:
            cmsAbout.whatWeDo?.length > 0 ? cmsAbout.whatWeDo : DEFAULT_ABOUT.whatWeDo,
          uspPoints:
            cmsAbout.uspPoints?.length > 0 ? cmsAbout.uspPoints : DEFAULT_ABOUT.uspPoints,
          milestones:
            cmsAbout.milestones?.length > 0 ? cmsAbout.milestones : DEFAULT_ABOUT.milestones,
          achievements:
            cmsAbout.achievements?.length > 0
              ? cmsAbout.achievements
              : DEFAULT_ABOUT.achievements,
          certifications:
            cmsAbout.certifications?.length > 0
              ? cmsAbout.certifications
              : DEFAULT_ABOUT.certifications,
          team: cmsAbout.team?.length > 0 ? cmsAbout.team : DEFAULT_ABOUT.team,
          businessApproach:
            cmsAbout.businessApproach?.length > 0
              ? cmsAbout.businessApproach
              : DEFAULT_ABOUT.businessApproach,
          futureGoals:
            cmsAbout.futureGoals?.length > 0 ? cmsAbout.futureGoals : DEFAULT_ABOUT.futureGoals,
        });
      }
      if (partnerRes?.partners) {
        setPartners(partnerRes.partners);
      }
    });
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-20">
        {/* 1. COMPANY INTRODUCTION */}
        <section className="max-w-4xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#8E9B82]/50 bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#47543B]">
            <Building2 className="h-3.5 w-3.5" /> 01 · {about.heroEyebrow}
          </span>
          <h1 className="text-4xl font-black leading-tight md:text-6xl text-[#132617]">
            {about.heroTitle}
          </h1>
          <p className="text-lg md:text-xl leading-relaxed text-neutral-700">
            {about.heroSubtitle}
          </p>
        </section>

        {/* 2. OUR STORY & JOURNEY */}
        <section className="space-y-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
                <Compass className="h-4 w-4" /> 02 · Our Story &amp; Journey
              </span>
              <h2 className="text-3xl font-black text-[#132617] leading-tight">
                From Botanical R&amp;D to an Audited{' '}
                <span
                  className="italic font-normal"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  Luxury Ecosystem.
                </span>
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-base text-neutral-700 leading-relaxed">
              {(about.storyParagraphs || []).map((p: string, idx: number) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-[#132617] text-[#F7F5EE] p-8 md:p-10">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {(about.milestones || []).map((m: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white/5 border border-white/10 p-6 space-y-2"
                >
                  <span className="text-xs font-black tracking-widest text-[#D4AF37]">
                    {m.year}
                  </span>
                  <h3 className="text-lg font-black">{m.title}</h3>
                  <p className="text-xs text-neutral-300 leading-relaxed">{m.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. MISSION & VISION */}
        <section className="space-y-6">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
            <Target className="h-4 w-4" /> 03 · Mission &amp; Vision
          </span>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl bg-white p-8 border border-black/10 shadow-2xs space-y-3">
              <span className="rounded-full bg-[#E6EBE0] text-[#132617] px-3 py-1 text-[10px] font-black uppercase tracking-widest">
                Our Mission
              </span>
              <h3 className="text-2xl font-black text-[#132617]">Purpose-Driven Craft</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">{about.mission}</p>
            </div>

            <div className="rounded-3xl bg-[#132617] text-[#F7F5EE] p-8 shadow-2xs space-y-3">
              <span className="rounded-full bg-[#D4AF37] text-[#132617] px-3 py-1 text-[10px] font-black uppercase tracking-widest">
                Long-Term Vision
              </span>
              <h3 className="text-2xl font-black">The Post-Hide Future</h3>
              <p className="text-sm text-neutral-300 leading-relaxed">{about.vision}</p>
            </div>
          </div>
        </section>

        {/* 4. OUR CORE VALUES */}
        <section className="space-y-6">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
              <Leaf className="h-4 w-4" /> 04 · Our Core Values
            </span>
            <h2 className="mt-2 text-3xl font-black text-[#132617]">
              Principles That Govern Every Stitch
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(about.coreValues || []).map((val: any, idx: number) => (
              <div
                key={idx}
                className="rounded-3xl bg-white p-6 border border-black/10 space-y-2.5 shadow-2xs"
              >
                <span className="text-xs font-mono font-black text-[#8C6D1F]">
                  0{idx + 1}
                </span>
                <h3 className="text-base font-black text-[#132617]">{val.title}</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. WHAT WE DO */}
        <section className="space-y-6">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
              <Layers className="h-4 w-4" /> 05 · What We Do
            </span>
            <h2 className="mt-2 text-3xl font-black text-[#132617]">
              Products, Marketplace &amp; Bespoke Solutions
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {(about.whatWeDo || []).map((item: any, idx: number) => (
              <div
                key={idx}
                className="rounded-3xl bg-white p-7 border border-black/10 flex flex-col justify-between gap-4 shadow-2xs"
              >
                <div className="space-y-3">
                  {item.tag && (
                    <span className="inline-block rounded-full bg-[#132617] text-[#D4AF37] px-3 py-1 text-[10px] font-black uppercase tracking-widest">
                      {item.tag}
                    </span>
                  )}
                  <h3 className="text-xl font-black text-[#132617]">{item.title}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. OUR UNIQUE SELLING PROPOSITION (USP) */}
        <section className="rounded-3xl bg-[#EAE5DC] p-8 md:p-12 space-y-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
              <Sparkles className="h-4 w-4" /> 06 · Why Choose TEROVA (Our USP)
            </span>
            <h2 className="mt-2 text-3xl font-black text-[#132617]">
              What Sets Us Apart From Hide &amp; Plastic &ldquo;Vegan&rdquo; Bags
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {(about.uspPoints || []).map((usp: any, idx: number) => (
              <div key={idx} className="rounded-2xl bg-white p-6 flex items-start gap-4 shadow-2xs">
                <CheckCircle2 className="h-5 w-5 text-[#132617] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-black text-[#132617]">{usp.title}</h3>
                  <p className="mt-1 text-xs text-neutral-600 leading-relaxed">
                    {usp.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. LEADERSHIP & MANAGEMENT TEAM */}
        {(about.team || []).length > 0 && (
          <section className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
                <Users className="h-4 w-4" /> 07 · Leadership &amp; Atelier Team
              </span>
              <h2 className="mt-2 text-3xl font-black text-[#132617]">
                The People Behind the Craft
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {about.team.map((member: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-3xl bg-white p-6 border border-black/10 space-y-4 shadow-2xs flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {member.imageUrl ? (
                      <img
                        src={member.imageUrl}
                        alt={member.name}
                        className="h-24 w-24 rounded-2xl object-cover border border-black/10"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#132617] text-[#D4AF37] text-2xl font-black">
                        {member.name?.[0] || 'T'}
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-black text-[#132617]">{member.name}</h3>
                      <p className="text-xs font-bold text-[#5A6344]">{member.role}</p>
                      <p className="mt-2 text-xs text-neutral-600 leading-relaxed">{member.bio}</p>
                    </div>
                  </div>
                  {member.linkedinUrl && (
                    <a
                      href={member.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#132617] hover:underline pt-2"
                    >
                      <Globe className="h-3.5 w-3.5" /> LinkedIn Profile{' '}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 8. OUR ACHIEVEMENTS, CERTIFICATIONS & PARTNERS */}
        <section className="space-y-8">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
              <Award className="h-4 w-4" /> 08 · Achievements, Certifications &amp; Partners
            </span>
            <h2 className="mt-2 text-3xl font-black text-[#132617]">
              Measurable Impact &amp; Ecosystem Recognition
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(about.achievements || []).map((ach: any, idx: number) => (
              <div key={idx} className="rounded-3xl bg-white p-6 border border-black/10 shadow-2xs">
                <h3 className="text-3xl font-black text-[#132617]">{ach.metric}</h3>
                <p className="mt-2 text-sm font-bold">{ach.label}</p>
                {ach.detail && <p className="mt-1 text-xs text-neutral-500">{ach.detail}</p>}
              </div>
            ))}
          </div>

          {/* Certifications Strip */}
          {(about.certifications || []).length > 0 && (
            <div className="flex flex-wrap gap-3">
              {about.certifications.map((cert: string, i: number) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-2 rounded-full bg-[#132617] text-[#F7F5EE] px-4 py-2 text-xs font-bold"
                >
                  <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
                  {cert}
                </span>
              ))}
            </div>
          )}

          {/* Live Partner Logos & Alliances */}
          {partners.length > 0 && (
            <div className="rounded-3xl bg-white p-7 border border-black/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-wider text-neutral-500">
                  Trusted Suppliers, Stockists &amp; B2B Partners
                </h3>
                <Link
                  href="/partners"
                  className="text-xs font-bold text-[#132617] hover:underline"
                >
                  View All Partners →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {partners.slice(0, 4).map((p) => (
                  <div
                    key={p._id}
                    className="rounded-2xl bg-[#F7F5EE] p-4 flex items-center gap-3"
                  >
                    {p.logoUrl ? (
                      <img
                        src={p.logoUrl}
                        alt={p.name}
                        className="h-10 w-10 rounded-xl object-contain bg-white p-1 border"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#132617] text-[#D4AF37] font-black text-sm">
                        {p.name?.[0] || 'P'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-black truncate">{p.name}</p>
                      <p className="text-[10px] text-neutral-500 truncate">{p.partnerType}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 9. OUR BUSINESS APPROACH */}
        <section className="space-y-6">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
              <ShieldCheck className="h-4 w-4" /> 09 · Our Business Approach
            </span>
            <h2 className="mt-2 text-3xl font-black text-[#132617]">
              Quality Standards, Methodology &amp; Customer Care
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {(about.businessApproach || []).map((step: any, idx: number) => (
              <div
                key={idx}
                className="rounded-3xl bg-white p-7 border border-black/10 space-y-3 shadow-2xs"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#132617] text-[#D4AF37] text-xs font-mono font-black">
                  {step.step}
                </span>
                <h3 className="text-lg font-black text-[#132617]">{step.title}</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 10. OUR FUTURE GOALS & COMMITMENT */}
        <section className="rounded-3xl bg-white p-8 md:p-12 border border-black/10 space-y-6 shadow-2xs">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
              <Rocket className="h-4 w-4" /> 10 · Future Goals &amp; Commitment
            </span>
            <h2 className="mt-2 text-3xl font-black text-[#132617]">
              Where We Are Taking Botanical Carry Next
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {(about.futureGoals || []).map((goal: string, idx: number) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#F7F5EE] p-5 border border-black/5 space-y-2"
              >
                <span className="text-[11px] font-black uppercase tracking-widest text-[#8C6D1F]">
                  Roadmap 0{idx + 1}
                </span>
                <p className="text-sm font-semibold text-[#132617] leading-relaxed">{goal}</p>
              </div>
            ))}
          </div>
        </section>

        {/* STRONG CALL TO ACTION */}
        <section className="rounded-3xl bg-[#132617] text-[#F7F5EE] p-8 md:p-14 flex flex-col md:flex-row md:items-center md:justify-between gap-8 shadow-xl">
          <div className="max-w-xl space-y-3">
            <span className="text-[11px] font-black uppercase tracking-[0.25em] text-[#D4AF37]">
              TEROVA Atelier · Luxury · Conscious · Timeless
            </span>
            <h2 className="text-3xl md:text-4xl font-black leading-tight">
              {about.ctaTitle || "Let's Build Something Great Together."}
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {about.ctaSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/collection"
              className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-7 py-4 text-xs font-black uppercase tracking-widest text-[#132617] hover:opacity-90 transition"
            >
              Explore Collection <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/vendor"
              className="rounded-full border border-white/25 px-7 py-4 text-xs font-bold uppercase tracking-widest text-white hover:bg-white/10 transition"
            >
              Partner With Us
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-white/25 px-7 py-4 text-xs font-bold uppercase tracking-widest text-white hover:bg-white/10 transition"
            >
              Contact Desk
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}