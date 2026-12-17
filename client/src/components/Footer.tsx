// client/src/components/Footer.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '@/services/api';

export default function Footer() {
  const [year, setYear] = useState(2026);
  // Inside Footer.tsx: add import { apiFetch } from '@/services/api';
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subError, setSubError] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setSubError('');
    try {
      await apiFetch('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), source: 'footer' }),
      });
      setSubscribed(true);
      setEmail('');
    } catch (err: any) {
      setSubError(err.message || 'Could not subscribe right now');
    } finally {
      setSubmitting(false);
    }
  };
  

  return (
    <footer className="bg-[#121315] text-[#F5F2EB] pt-20 pb-10 px-6 md:px-12 border-t border-white/10">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 pb-16 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src="/images/terova-icon-2.png"
                alt="TEROVA"
                className="h-20 w-20 rounded-lg object-contain"
              />
              <span className="text-xl font-extrabold tracking-[0.25em] uppercase">TEROVA</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-neutral-400">
              Architectural carry goods crafted with plant-derived bio-leather exteriors (cactus, apple, pineapple &amp; corn composites) paired with organic cotton linings and brass-finish hardware.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
                PETA-Approved Vegan
              </span>
              <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">
                5-Year Warranty
              </span>
            </div>
            <div className="flex flex-wrap gap-5 text-xs text-neutral-400">
              <Link href="/shipping-returns" className="hover:text-white">
                Shipping &amp; Returns
              </Link>
              <Link href="/privacy-terms" className="hover:text-white">
                Privacy &amp; Terms
              </Link>
              <Link href="/contact" className="hover:text-white">
                Contact &amp; Grievance
              </Link>
            </div>
          </div>

          {/* Collection Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
              Collection
            </h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/collection" className="hover:text-white transition">
                  All Editions
                </Link>
              </li>
              <li>
                <Link href="/collection?category=backpacks" className="hover:text-white transition">
                  Backpacks
                </Link>
              </li>
              <li>
                <Link href="/collection?category=travel-bags" className="hover:text-white transition">
                  Travel &amp; Trunks
                </Link>
              </li>
              <li>
                <Link href="/collection?category=handbags" className="hover:text-white transition">
                  Satchels &amp; Totes
                </Link>
              </li>
              <li>
                <Link href="/collection?category=wallets" className="hover:text-white transition">
                  Wallets &amp; Small Goods
                </Link>
              </li>
            </ul>
          </div>

          {/* House & Enterprise */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
              The House
            </h4>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/our-story" className="hover:text-white transition">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/know-leathers" className="hover:text-white transition">
                  K(NO)W Leathers
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition">
                  Journal &amp; Insights
                </Link>
              </li>
              <li>
                <Link href="/partners" className="hover:text-white transition">
                  Clients &amp; Partners
                </Link>
              </li>
              <li>
                <Link href="/testimonials" className="hover:text-white transition">
                  Testimonials
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-white transition">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-white transition">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/vendor" className="hover:text-white transition">
                  Vendor Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
              Private Drops &amp; Notes
            </h4>
            <p className="text-sm text-neutral-400">
              Receive early access to small-batch botanical leather releases and care guides.
            </p>
           {subscribed ? (
              <div className="flex items-center gap-2 rounded-full bg-emerald-950/60 border border-emerald-500/30 px-4 py-3 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Welcome to TEROVA Atelier.
              </div>
            ) : (
              <div className="space-y-2">
                <form onSubmit={handleSubscribe} className="flex items-center gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 rounded-full bg-white/10 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    aria-label="Subscribe"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D4AF37] text-[#121315] transition hover:scale-105 disabled:opacity-50"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
                {subError && <p className="text-xs text-rose-400 pl-2">{subError}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-8 flex flex-col gap-4 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} TEROVA Atelier. All rights reserved.</p>
          <div className="flex gap-6">
            <span>Pan-India Express Shipping</span>
            <span>·</span>
            <span>Cruelty-Free Certified</span>
            <span>·</span>
            <Link href="/admin" className="hover:text-neutral-300">
              Admin Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}