'use client';
import Link from 'next/link';
import { ChevronRight, Quote } from 'lucide-react';
import { reviews } from '@/data/mock';
import { formatDate } from '@/lib/utils';

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} className="w-4 h-4" fill={star <= rating ? '#F59E0B' : '#E5E7EB'} viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

// Summary stats
const avgRating = reviews.reduce((a, b) => a + b.rating, 0) / reviews.length;
const ratingCounts = [5, 4, 3, 2, 1].map(r => ({
  rating: r,
  count: reviews.filter(rev => rev.rating === r).length,
  pct: Math.round((reviews.filter(rev => rev.rating === r).length / reviews.length) * 100),
}));

export default function ReviewsPage() {
  return (
    <div className="bg-lumi-milk min-h-screen">
      <div className="bg-white border-b border-lumi-border">
        <div className="page-container py-10">
          <nav className="flex items-center gap-2 text-sm text-lumi-muted mb-4">
            <Link href="/" className="hover:text-lumi-text">Головна</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-lumi-text">Відгуки</span>
          </nav>
          <h1 className="section-title">Відгуки клієнтів</h1>
          <p className="text-lumi-muted mt-2">Реальні відгуки від наших клієнток.</p>
        </div>
      </div>

      <div className="page-container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-soft p-6 sticky top-24">
              <h3 className="font-serif font-medium text-lumi-text text-xl mb-6">Загальна оцінка</h3>

              <div className="flex flex-col items-center gap-3 mb-6 pb-6 border-b border-lumi-border">
                <p className="text-6xl font-serif font-bold text-lumi-text">{avgRating.toFixed(1)}</p>
                <StarRating rating={Math.round(avgRating)} />
                <p className="text-sm text-lumi-muted">На основі {reviews.length} відгуків</p>
              </div>

              <div className="space-y-2.5">
                {ratingCounts.map(({ rating, count, pct }) => (
                  <div key={rating} className="flex items-center gap-3">
                    <span className="text-sm text-lumi-muted w-4 text-right">{rating}</span>
                    <svg className="w-3.5 h-3.5 fill-amber-400 flex-shrink-0" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <div className="flex-1 bg-lumi-cream rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-sm text-lumi-muted w-6">{count}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-lumi-border">
                <Link href="/booking" className="btn-primary w-full justify-center">
                  Записатись
                </Link>
              </div>
            </div>
          </div>

          {/* Reviews list */}
          <div className="lg:col-span-2 space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-2xl shadow-soft p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    {review.clientAvatar ? (
                      <img src={review.clientAvatar} alt={review.clientName} className="w-11 h-11 rounded-full object-cover" />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-lumi-cream flex items-center justify-center text-lumi-rose font-semibold">
                        {review.clientName[0]}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-lumi-text">{review.clientName}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <StarRating rating={review.rating} />
                        <span className="text-xs text-lumi-muted">{formatDate(review.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  <Quote className="w-5 h-5 text-lumi-blush flex-shrink-0" />
                </div>

                <p className="text-lumi-text leading-relaxed">{review.text}</p>

                {(review.serviceName || review.masterName) && (
                  <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-lumi-border">
                    {review.serviceName && (
                      <span className="text-xs bg-lumi-cream text-lumi-muted rounded-full px-3 py-1">
                        💅 {review.serviceName}
                      </span>
                    )}
                    {review.masterName && (
                      <span className="text-xs bg-lumi-cream text-lumi-muted rounded-full px-3 py-1">
                        👩‍🎨 {review.masterName}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
