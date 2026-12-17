// client/src/app/blog/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Search, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

const CATEGORIES = [
  'All',
  'Materials',
  'Craftsmanship',
  'Sustainability',
  'Care Guide',
  'Journal',
  'Announcements',
];

export default function BlogPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== 'All') params.set('category', category);
        if (search.trim()) params.set('search', search.trim());
        const res = await apiFetch<{ articles: any[] }>(`/cms/articles?${params.toString()}`);
        if (active) setArticles(res.articles || []);
      } catch {
        if (active) setArticles([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    const t = setTimeout(load, 180);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [category, search]);

  const featuredArticle = articles.find((a) => a.featured) || articles[0];
  const restArticles = featuredArticle
    ? articles.filter((a) => a._id !== featuredArticle._id)
    : articles;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-12">
        {/* Header */}
        <section className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
            <BookOpen className="h-3.5 w-3.5" /> TEROVA Journal &amp; Material Insights
          </span>
          <h1 className="text-4xl font-black leading-tight md:text-6xl">
            Notes on Botanical Craft,{' '}
            <span
              className="italic font-normal text-[#132617]"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Science &amp; Longevity.
            </span>
          </h1>
          <p className="text-base text-neutral-600 leading-relaxed">
            Deep dives into Nopal Cactus, Apple Skin, Piñatex &amp; Cork bio-substrates, anti-greenwashing material audits, and seasonal carry care.
          </p>
        </section>

        {/* Search & Category Filters */}
        <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  category === cat
                    ? 'bg-[#132617] text-[#F7F5EE]'
                    : 'bg-white border border-black/10 text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search essays & guides..."
              className="w-full rounded-full bg-white border border-black/10 pl-10 pr-4 py-2.5 text-xs outline-none focus:border-[#132617]"
            />
          </div>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-3xl bg-white/70 animate-pulse" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center border border-black/10 space-y-3">
            <p className="text-lg font-black">No published articles match your filter</p>
            <p className="text-sm text-neutral-500">
              Try another topic or publish new stories from the Admin Website CMS.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Featured Lead Story */}
            {featuredArticle && (
              <Link
                href={`/blog/${featuredArticle.slug}`}
                className="group grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-[#132617] text-[#F7F5EE] shadow-md hover:shadow-xl transition"
              >
                <div className="lg:col-span-5 bg-[#1D2921] min-h-[260px] flex items-center justify-center overflow-hidden">
                  {featuredArticle.coverImage ? (
                    <img
                      src={featuredArticle.coverImage}
                      alt={featuredArticle.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="p-10 text-center space-y-2">
                      <Sparkles className="mx-auto h-10 w-10 text-[#D4AF37]" />
                      <p className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                        Featured Essay
                      </p>
                    </div>
                  )}
                </div>
                <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="rounded-full bg-[#D4AF37] px-3 py-1 font-black uppercase text-[#132617]">
                        {featuredArticle.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-neutral-300">
                        <Clock className="h-3.5 w-3.5" /> {featuredArticle.readTimeMinutes || 4} min read
                      </span>
                    </div>
                    <h2 className="text-2xl md:text-4xl font-black leading-tight group-hover:text-[#D4AF37] transition">
                      {featuredArticle.title}
                    </h2>
                    <p className="text-sm md:text-base text-neutral-300 leading-relaxed">
                      {featuredArticle.excerpt}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs">
                    <span>
                      By <strong>{featuredArticle.authorName}</strong> · {featuredArticle.authorRole}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-widest text-[#D4AF37]">
                      Read Essay <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Article Grid */}
            {restArticles.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {restArticles.map((art) => (
                  <Link
                    key={art._id}
                    href={`/blog/${art.slug}`}
                    className="group rounded-3xl bg-white border border-black/10 overflow-hidden flex flex-col justify-between hover:border-[#132617]/40 hover:shadow-md transition"
                  >
                    <div>
                      {art.coverImage ? (
                        <div className="h-48 overflow-hidden bg-[#EFECE3]">
                          <img
                            src={art.coverImage}
                            alt={art.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        </div>
                      ) : (
                        <div className="h-36 bg-gradient-to-br from-[#132617] to-[#26432C] p-6 flex items-end">
                          <span className="rounded-full bg-[#D4AF37] px-3 py-1 text-[10px] font-black uppercase text-[#132617]">
                            {art.category}
                          </span>
                        </div>
                      )}
                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between text-[11px] font-bold text-neutral-500">
                          <span className="uppercase text-[#132617]">{art.category}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {art.readTimeMinutes || 4} min
                          </span>
                        </div>
                        <h3 className="text-lg font-black leading-snug group-hover:text-[#132617]">
                          {art.title}
                        </h3>
                        <p className="text-xs text-neutral-600 line-clamp-3 leading-relaxed">
                          {art.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-black/5 flex items-center justify-between text-xs font-bold">
                      <span className="text-neutral-500">{art.authorName}</span>
                      <span className="inline-flex items-center gap-1 text-[#132617]">
                        Read <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}