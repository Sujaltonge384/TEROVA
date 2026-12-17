// client/src/app/faqs/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, HelpCircle, Search } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

const FAQ_CATEGORIES = [
  'All',
  'Materials & Care',
  'Orders & Shipping',
  'Returns & Warranty',
  'Vendor Marketplace',
  'Sustainability & Ethics',
];

export default function FaqsPage() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== 'All') params.set('category', category);
        if (search.trim()) params.set('search', search.trim());
        const res = await apiFetch<{ faqs: any[] }>(`/cms/faqs?${params.toString()}`);
        if (active) {
          setFaqs(res.faqs || []);
          if ((res.faqs || []).length > 0 && !openId) {
            setOpenId(res.faqs[0]._id);
          }
        }
      } catch {
        if (active) setFaqs([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    const t = setTimeout(load, 150);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [category, search]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-10">
        <section className="space-y-4">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
            <HelpCircle className="h-3.5 w-3.5" /> Knowledge Base
          </span>
          <h1 className="text-4xl font-black leading-tight md:text-6xl">
            Frequently Asked{' '}
            <span
              className="italic font-normal text-[#132617]"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Questions.
            </span>
          </h1>
          <div className="relative pt-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 mt-1 h-4 w-4 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cactus care, shipping, returns, vendor KYC..."
              className="w-full rounded-full bg-white border border-black/10 pl-11 pr-5 py-3.5 text-sm outline-none focus:border-[#132617]"
            />
          </div>
        </section>

        <div className="flex flex-wrap gap-2">
          {FAQ_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                category === c
                  ? 'bg-[#132617] text-[#F7F5EE]'
                  : 'bg-white border border-black/10 text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 rounded-2xl bg-white/70 animate-pulse" />
            ))}
          </div>
        ) : faqs.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center border border-black/10">
            <p className="font-bold">No matching questions found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {faqs.map((faq) => {
              const isOpen = openId === faq._id;
              return (
                <div
                  key={faq._id}
                  className="rounded-2xl bg-white border border-black/10 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenId(isOpen ? null : faq._id)}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A6344]">
                        {faq.category}
                      </span>
                      <h2 className="text-base font-black text-[#132617] mt-0.5">{faq.question}</h2>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-neutral-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-sm text-neutral-600 leading-relaxed border-t border-black/5">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="rounded-3xl bg-[#132617] text-[#F7F5EE] p-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-black">Still have a specific material or order question?</h3>
            <p className="text-xs text-neutral-300 mt-1">
              Our Mumbai Atelier concierge desk replies within 48 hours.
            </p>
          </div>
          <Link
            href="/contact"
            className="rounded-full bg-[#D4AF37] px-6 py-3 text-xs font-black uppercase tracking-widest text-[#132617]"
          >
            Contact Us
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}