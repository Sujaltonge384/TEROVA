// client/src/app/blog/[slug]/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, Tag } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-bold text-[#132617]">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

function ArticleContent({ content }: { content: string }) {
  const blocks = (content || '').split(/\n\n+/);
  return (
    <div className="space-y-5 text-base leading-relaxed text-neutral-700">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith('### ')) {
          return (
            <h2 key={idx} className="pt-4 text-2xl font-black text-[#132617]">
              {trimmed.replace(/^###\s+/, '')}
            </h2>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={idx} className="pt-4 text-3xl font-black text-[#132617]">
              {trimmed.replace(/^##\s+/, '')}
            </h2>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {renderInlineBold(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

export default function BlogArticlePage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [article, setArticle] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiFetch<{ article: any; related: any[] }>(`/cms/articles/${slug}`)
      .then((res) => {
        setArticle(res.article);
        setRelated(res.related || []);
      })
      .catch(() => setArticle(null))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 pt-28 pb-20 px-6 md:px-12">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-[#132617]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Journal
        </Link>

        {loading ? (
          <div className="mt-10 h-64 rounded-3xl bg-white/70 animate-pulse" />
        ) : !article ? (
          <div className="mt-10 rounded-3xl bg-white p-12 text-center border border-black/10 space-y-4">
            <h1 className="text-2xl font-black">Article Not Found</h1>
            <Link
              href="/blog"
              className="inline-block rounded-full bg-[#132617] px-6 py-3 text-xs font-bold text-white"
            >
              Browse All Insights
            </Link>
          </div>
        ) : (
          <article className="mt-8 space-y-8">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                <span className="rounded-full bg-[#132617] px-3 py-1 text-[#D4AF37] uppercase">
                  {article.category}
                </span>
                <span className="inline-flex items-center gap-1 text-neutral-500">
                  <Clock className="h-3.5 w-3.5" /> {article.readTimeMinutes || 4} min read
                </span>
                <span className="inline-flex items-center gap-1 text-neutral-500">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(article.publishedAt || article.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <h1 className="text-3xl md:text-5xl font-black leading-tight text-[#132617]">
                {article.title}
              </h1>
              <p className="text-lg text-neutral-600 leading-relaxed">{article.excerpt}</p>

              <div className="flex items-center gap-3 pt-2 text-xs">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#132617] text-[#D4AF37] font-black">
                  {article.authorName?.[0] || 'T'}
                </div>
                <div>
                  <p className="font-bold text-sm">{article.authorName}</p>
                  <p className="text-neutral-500">{article.authorRole}</p>
                </div>
              </div>
            </header>

            {article.coverImage && (
              <div className="overflow-hidden rounded-3xl border border-black/10 bg-white">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="w-full max-h-[460px] object-cover"
                />
              </div>
            )}

            <div className="rounded-3xl bg-white p-8 md:p-12 border border-black/10 shadow-2xs">
              <ArticleContent content={article.content} />

              {article.tags?.length > 0 && (
                <div className="mt-10 pt-6 border-t border-black/10 flex flex-wrap items-center gap-2">
                  <Tag className="h-4 w-4 text-neutral-400" />
                  {article.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#F7F5EE] px-3 py-1 text-xs font-semibold text-[#132617]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {related.length > 0 && (
              <section className="pt-8 space-y-4">
                <h3 className="text-xl font-black">Related Reading</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {related.map((rel) => (
                    <Link
                      key={rel._id}
                      href={`/blog/${rel.slug}`}
                      className="rounded-2xl bg-white p-5 border border-black/10 hover:border-[#132617]/40 transition space-y-2"
                    >
                      <span className="text-[10px] font-bold uppercase text-[#5A6344]">
                        {rel.category}
                      </span>
                      <h4 className="font-black text-sm leading-snug">{rel.title}</h4>
                      <p className="text-xs text-neutral-500 line-clamp-2">{rel.excerpt}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>
        )}
      </main>
      <Footer />
    </div>
  );
}