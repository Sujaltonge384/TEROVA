// client/src/app/testimonials/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Quote, Star } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ testimonials: any[] }>('/cms/testimonials')
      .then((res) => setTestimonials(res.testimonials || []))
      .catch(() => setTestimonials([]))
      .finally(() => setLoading(false));
  }, []);

  const avgRating = testimonials.length
    ? (testimonials.reduce((sum, t) => sum + (t.rating || 5), 0) / testimonials.length).toFixed(1)
    : '4.9';

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-12">
        <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
              <Quote className="h-3.5 w-3.5" /> Collector Stories
            </span>
            <h1 className="text-4xl font-black leading-tight md:text-6xl">
              Carried Through Monsoon,{' '}
              <span
                className="italic font-normal text-[#132617]"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Flights &amp; Daily Rituals.
              </span>
            </h1>
          </div>

          <div className="rounded-3xl bg-[#132617] text-[#F7F5EE] px-7 py-5 shrink-0">
            <div className="flex items-center gap-1 text-[#D4AF37]">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="mt-2 text-3xl font-black">{avgRating} / 5.0</p>
            <p className="text-xs text-neutral-300">
              Across {testimonials.length || 'verified'} collector reviews
            </p>
          </div>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 rounded-3xl bg-white/70 animate-pulse" />
            ))}
          </div>
        ) : testimonials.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center border border-black/10">
            <p className="font-bold">Collector reviews will appear here soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t._id}
                className="rounded-3xl bg-white p-7 border border-black/10 flex flex-col justify-between gap-6 shadow-2xs"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-[#D4AF37]">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    {t.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-neutral-700 italic">“{t.quote}”</p>
                </div>

                <div className="border-t border-black/5 pt-4 flex items-center gap-3">
                  {t.avatarUrl ? (
                    <img
                      src={t.avatarUrl}
                      alt={t.customerName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#132617] text-[#D4AF37] text-xs font-black">
                      {t.customerName?.[0] || 'C'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-black truncate">{t.customerName}</p>
                    <p className="text-xs text-neutral-500 truncate">
                      {[t.customerTitle, t.customerLocation].filter(Boolean).join(' · ')}
                    </p>
                    {t.productName && (
                      <p className="text-[11px] font-bold text-[#132617] truncate mt-0.5">
                        {t.productName}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center pt-4">
          <Link
            href="/collection"
            className="inline-block rounded-full bg-[#132617] px-8 py-4 text-xs font-bold uppercase tracking-widest text-[#F7F5EE]"
          >
            Explore Carry Goods →
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}