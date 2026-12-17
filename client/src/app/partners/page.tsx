// client/src/app/partners/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Handshake, MapPin } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

const TYPES = [
  'All',
  'Material Supplier',
  'B2B Client',
  'Retail Stockist',
  'Certification & Alliance',
];

export default function PartnersPage() {
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    setLoading(true);
    const q = typeFilter !== 'All' ? `?partnerType=${encodeURIComponent(typeFilter)}` : '';
    apiFetch<{ partners: any[] }>(`/cms/partners${q}`)
      .then((res) => setPartners(res.partners || []))
      .catch(() => setPartners([]))
      .finally(() => setLoading(false));
  }, [typeFilter]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-12">
        <section className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
            <Handshake className="h-3.5 w-3.5" /> Ecosystem &amp; Alliances
          </span>
          <h1 className="text-4xl font-black leading-tight md:text-6xl">
            Botanical Tanneries, B2B Clients &amp;{' '}
            <span
              className="italic font-normal text-[#132617]"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Conscious Stockists.
            </span>
          </h1>
          <p className="text-base text-neutral-600 leading-relaxed">
            Every TEROVA piece traces back to agricultural innovators, zero-PVC substrate mills, and corporate partners replacing traditional leather gifting.
          </p>
        </section>

        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                typeFilter === t
                  ? 'bg-[#132617] text-[#F7F5EE]'
                  : 'bg-white border border-black/10 text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-44 rounded-3xl bg-white/70 animate-pulse" />
            ))}
          </div>
        ) : partners.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center border border-black/10">
            <p className="font-bold">No partners listed under this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {partners.map((p) => (
              <div
                key={p._id}
                className="rounded-3xl bg-white p-7 border border-black/10 flex flex-col justify-between gap-5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {p.logoUrl ? (
                      <img
                        src={p.logoUrl}
                        alt={p.name}
                        className="h-14 w-14 rounded-2xl object-contain bg-[#F7F5EE] p-2 border"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#132617] text-[#D4AF37] text-xl font-black">
                        {p.name?.[0] || 'T'}
                      </div>
                    )}
                    <div>
                      <span className="rounded-full bg-[#E6EBE0] text-[#132617] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                        {p.partnerType}
                      </span>
                      <h2 className="mt-1 text-xl font-black">{p.name}</h2>
                      {p.location && (
                        <p className="inline-flex items-center gap-1 text-xs text-neutral-500">
                          <MapPin className="h-3 w-3" /> {p.location}
                        </p>
                      )}
                    </div>
                  </div>
                  {p.highlightMetric && (
                    <span className="rounded-full bg-[#132617] text-[#D4AF37] px-3 py-1 text-[10px] font-black uppercase">
                      {p.highlightMetric}
                    </span>
                  )}
                </div>

                <p className="text-sm text-neutral-600 leading-relaxed">{p.summary}</p>

                {p.websiteUrl && (
                  <a
                    href={p.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#132617] hover:underline"
                  >
                    Visit Partner Website <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {/* B2B & Marketplace CTA */}
        <section className="rounded-3xl bg-[#132617] text-[#F7F5EE] p-8 md:p-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
              Collaborate With TEROVA
            </p>
            <h2 className="text-2xl md:text-3xl font-black">
              Are you an independent vegan-leather brand or corporate buyer?
            </h2>
            <p className="text-sm text-neutral-300">
              Apply to sell on our audited marketplace or request custom corporate carry runs.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/vendor"
              className="rounded-full bg-[#D4AF37] px-6 py-3.5 text-xs font-black uppercase tracking-widest text-[#132617]"
            >
              Vendor Portal
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-white/25 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-white/10"
            >
              B2B Inquiry
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}