// client/src/components/ProductReviewsSection.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { apiFetch } from '@/services/api';
import { useStore } from '@/context/StoreContext';

export default function ProductReviewsSection({ productId }: { productId: string }) {
  const { user, setIsProfileOpen, showToast } = useStore();
  const [reviews, setReviews] = useState<any[]>([]);
  const [avg, setAvg] = useState(0);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = () => {
    if (!productId || productId.startsWith('prod-')) return;
    apiFetch<{ reviews: any[]; averageRating: number }>(`/reviews/product/${productId}`)
      .then((res) => {
        setReviews(res.reviews || []);
        setAvg(res.averageRating || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadReviews();
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsProfileOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch(`/reviews/product/${productId}`, {
        method: 'POST',
        body: JSON.stringify({ rating, title, comment }),
      });
      showToast('Thank you! Your review has been published.', 'success');
      setTitle('');
      setComment('');
      loadReviews();
    } catch (err: any) {
      showToast(err.message || 'Could not submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-14 border-t border-black/10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
            Collector Feedback
          </span>
          <h2 className="mt-1 text-2xl md:text-3xl font-black text-[#132617]">
            Verified Product Reviews ({reviews.length})
          </h2>
        </div>
        {reviews.length > 0 && (
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 border border-black/10 text-sm font-black">
            <Star className="h-4 w-4 fill-[#D4AF37] text-[#D4AF37]" />
            <span>{avg} / 5.0</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl bg-white p-6 border border-black/10 space-y-4 h-fit"
        >
          <h3 className="text-base font-black">Write a Review</h3>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} stars`}
                className="p-1"
              >
                <Star
                  className={`h-5 w-5 ${
                    star <= rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-neutral-300'
                  }`}
                />
              </button>
            ))}
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Headline (optional)"
            className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm outline-none"
          />
          <textarea
            required
            minLength={5}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with material feel, stitching & daily carry..."
            className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-sm outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#132617] py-3 text-xs font-bold uppercase tracking-widest text-white"
          >
            {submitting ? 'Publishing...' : user ? 'Submit Review' : 'Sign In to Review'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 border border-black/10 text-sm text-neutral-500">
              No product reviews yet. Be the first collector to review this piece!
            </div>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="rounded-3xl bg-white p-6 border border-black/10 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[#D4AF37]">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  {r.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">
                      <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                    </span>
                  )}
                </div>
                {r.title && <h4 className="font-black text-sm">{r.title}</h4>}
                <p className="text-sm text-neutral-700 leading-relaxed">{r.comment}</p>
                <p className="text-xs text-neutral-400">
                  {r.authorName} · {new Date(r.createdAt).toLocaleDateString('en-IN')}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}