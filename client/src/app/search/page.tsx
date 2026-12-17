// client/src/app/search/page.tsx
'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, BookOpen, Search, ShoppingBag } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQ = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [products, setProducts] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(initialQ);
    if (!initialQ.trim()) {
      setProducts([]);
      setArticles([]);
      return;
    }

    let active = true;
    setLoading(true);
    Promise.all([
      apiFetch<{ products: any[] }>(`/products?search=${encodeURIComponent(initialQ)}`).catch(() => ({
        products: [],
      })),
      apiFetch<{ articles: any[] }>(`/cms/articles?search=${encodeURIComponent(initialQ)}`).catch(
        () => ({ articles: [] })
      ),
    ])
      .then(([prodRes, artRes]) => {
        if (!active) return;
        setProducts(prodRes.products || []);
        setArticles(artRes.articles || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialQ]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-12">
      <section className="space-y-4">
        <h1 className="text-3xl md:text-5xl font-black text-[#132617]">Search TEROVA</h1>
        <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cactus totes, backpacks, wallets, articles..."
              className="w-full rounded-full bg-white border border-black/15 pl-11 pr-4 py-3 text-sm outline-none focus:border-[#132617]"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#132617] px-6 py-3 text-xs font-bold uppercase tracking-widest text-white"
          >
            Search
          </button>
        </form>
      </section>

      {loading ? (
        <p className="text-sm text-neutral-500">Searching live catalog &amp; journal...</p>
      ) : !initialQ.trim() ? (
        <p className="text-sm text-neutral-500">Enter a keyword above to search products and essays.</p>
      ) : (
        <div className="space-y-12">
          <section className="space-y-5">
            <h2 className="flex items-center gap-2 text-lg font-black">
              <ShoppingBag className="h-4 w-4 text-[#132617]" /> Products ({products.length})
            </h2>
            {products.length === 0 ? (
              <p className="text-sm text-neutral-500">No matching products found.</p>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => (
                  <Link
                    key={p._id}
                    href={`/product/${p.slug}`}
                    className="rounded-3xl bg-white p-5 border border-black/10 hover:border-[#132617]/40 transition space-y-3"
                  >
                    <img
                      src={p.variants?.[0]?.imageUrl || '/images/backpack.png'}
                      alt={p.name}
                      className="h-44 w-full object-contain bg-[#F7F5EE] rounded-2xl p-3"
                    />
                    <div>
                      <p className="text-[11px] font-bold uppercase text-[#5A6344]">{p.material}</p>
                      <h3 className="text-base font-black mt-0.5">{p.name}</h3>
                      <p className="text-sm font-black mt-1">₹{p.price.toLocaleString('en-IN')}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {articles.length > 0 && (
            <section className="space-y-5">
              <h2 className="flex items-center gap-2 text-lg font-black">
                <BookOpen className="h-4 w-4 text-[#132617]" /> Journal Insights ({articles.length})
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {articles.map((art) => (
                  <Link
                    key={art._id}
                    href={`/blog/${art.slug}`}
                    className="rounded-2xl bg-white p-5 border border-black/10 hover:border-[#132617]/40 transition flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#5A6344]">
                        {art.category}
                      </span>
                      <h3 className="text-sm font-black mt-0.5">{art.title}</h3>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <Suspense fallback={<div className="flex-1 pt-32 text-center text-sm">Loading search...</div>}>
        <SearchContent />
      </Suspense>
      <Footer />
    </div>
  );
}