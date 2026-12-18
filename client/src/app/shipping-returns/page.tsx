// client/src/app/shipping-returns/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

export default function ShippingReturnsPage() {
  const [meta, setMeta] = useState<any>({
    freeShippingThreshold: 999,
    flatShippingFee: 99,
    returnWindowDays: 14,
    supportEmail: 'support@terova.in',
  });

  useEffect(() => {
    apiFetch<{ storeMeta: any }>('/cms/site')
      .then((res) => {
        if (res.storeMeta) setMeta((prev: any) => ({ ...prev, ...res.storeMeta }));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
            TEROVA Atelier Policies
          </span>
          <h1 className="mt-2 text-4xl font-black md:text-5xl text-[#132617]">
            Shipping, Returns &amp; Warranty Policy
          </h1>
        </div>

        <section className="rounded-3xl bg-white p-6 md:p-8 border border-black/10 space-y-3 text-sm leading-relaxed text-neutral-700">
          <h2 className="text-lg font-extrabold text-[#132617]">1. Shipping &amp; Dispatch (India)</h2>
          <p>
            Orders dispatch within 1–2 business days after payment verification. Enjoy{' '}
            <strong>
              complimentary express delivery on orders above ₹
              {(meta.freeShippingThreshold ?? 999).toLocaleString('en-IN')}
            </strong>{' '}
            (a flat ₹{meta.flatShippingFee ?? 99} delivery fee applies below this threshold).
          </p>
        </section>

        <section className="rounded-3xl bg-white p-6 md:p-8 border border-black/10 space-y-3 text-sm leading-relaxed text-neutral-700">
          <h2 className="text-lg font-extrabold text-[#132617]">2. Returns &amp; Exchanges</h2>
          <p>
            Unused items in original packaging with dust bags and tags intact may be returned or
            exchanged within <strong>{meta.returnWindowDays ?? 14} days</strong> of delivery
            directly from your{' '}
            <Link href="/orders" className="underline font-bold text-[#132617]">
              My Orders
            </Link>{' '}
            portal. Refunds for prepaid orders are processed back to the original payment method.
          </p>
        </section>

        <section className="rounded-3xl bg-white p-6 md:p-8 border border-black/10 space-y-3 text-sm leading-relaxed text-neutral-700">
          <h2 className="text-lg font-extrabold text-[#132617]">3. Care, Warranty &amp; Support</h2>
          <p>
            For damaged, defective, or wrong-SKU items, raise a ticket on our Support page or write
            to <strong>{meta.supportEmail}</strong> with your Order Number.
          </p>
          <Link
            href="/contact"
            className="inline-block pt-2 text-xs font-bold uppercase tracking-widest text-[#132617] underline"
          >
            Request Return or Support →
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}