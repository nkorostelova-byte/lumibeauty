// сторінка відгуків
'use client';
import Link from 'next/link';
import { ChevronRight, Quote, Send } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { masters, services } from '@/data/mock';
import { formatDate, cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import type { Review } from '@/types';
import { reviews as initialReviews } from '@/data/mock';
import styles from './Reviews.module.css';

function StarRating({ rating, interactive = false, onRate }: {
  rating: number;
  interactive?: boolean;
  onRate?: (r: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <svg
          key={n}
          className={cn('w-5 h-5 transition-transform', interactive && 'cursor-pointer hover:scale-110')}
          fill={(interactive ? (hovered || rating) : rating) >= n ? '#F59E0B' : '#E5E7EB'}
          viewBox="0 0 20 20"
          onMouseEnter={() => interactive && setHovered(n)}
          onMouseLeave={() => interactive && setHovered(0)}
          onClick={() => interactive && onRate && onRate(n)}
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewForm({ onSubmit }: { onSubmit: (r: Review) => void }) {
  const { user } = useAuthStore();
  const [ready, setReady] = useState(false);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [masterId, setMasterId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { setReady(true); }, []);

  if (!ready) return null;

  if (!user || user.role !== 'client') {
    return (
      <div className={styles.formLoginPrompt}>
        <div className="text-3xl mb-3">✍️</div>
        <h3 className="font-serif font-medium text-lumi-text text-lg mb-2">Залишити відгук</h3>
        <p className="text-lumi-muted text-sm mb-4">Щоб залишити відгук, увійдіть до свого кабінету</p>
        <Link href="/auth/login" className="btn-primary justify-center">Увійти</Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) { toast.error('Напишіть текст відгуку'); return; }
    if (text.trim().length < 20) { toast.error('Відгук занадто короткий (мінімум 20 символів)'); return; }
    if (rating === 0) { toast.error('Оберіть оцінку'); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 600));

    const master = masters.find(m => m.id === masterId);
    const service = services.find(s => s.id === serviceId);

    const review: Review = {
      id: `rev-${Date.now()}`,
      clientId: user.id,
      clientName: user.name,
      masterId: masterId || undefined,
      masterName: master?.name,
      serviceId: serviceId || undefined,
      serviceName: service?.name,
      rating,
      text: text.trim(),
      createdAt: new Date().toISOString().split('T')[0],
    };

    onSubmit(review);
    setText('');
    setRating(5);
    setMasterId('');
    setServiceId('');
    setLoading(false);
    toast.success('Дякуємо за відгук! 🌸');
  };

  return (
    <div className={styles.formCard}>
      <h3 className="font-serif font-medium text-lumi-text text-xl mb-5">✍️ Залишити відгук</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Ваша оцінка *</label>
          <StarRating rating={rating} interactive onRate={setRating} />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Майстер (необов'язково)</label>
          <select className="input-field" value={masterId} onChange={e => setMasterId(e.target.value)}>
            <option value="">— Оберіть майстра —</option>
            {masters.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Послуга (необов'язково)</label>
          <select className="input-field" value={serviceId} onChange={e => setServiceId(e.target.value)}>
            <option value="">— Оберіть послугу —</option>
            {services.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>Ваш відгук *</label>
          <textarea
            className="input-field resize-none"
            rows={4}
            placeholder="Розкажіть про ваш досвід відвідування салону..."
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={500}
          />
          <p className={styles.charCount}>{text.length}/500</p>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
          {loading ? 'Відправляємо...' : (
            <><Send className="w-4 h-4" /> Опублікувати відгук</>
          )}
        </button>
      </form>
    </div>
  );
}

export default function ReviewsPage() {
  const [list, setList] = useState<Review[]>(initialReviews);

  const avg = list.reduce((a, b) => a + b.rating, 0) / list.length;
  const counts = [5, 4, 3, 2, 1].map(r => ({
    rating: r,
    count: list.filter(v => v.rating === r).length,
    pct: Math.round((list.filter(v => v.rating === r).length / list.length) * 100),
  }));

  return (
    <div className={styles.pageWrap}>
      <div className={styles.pageHeader}>
        <div className="page-container py-10">
          <nav className={styles.breadcrumb}>
            <Link href="/" className="hover:text-lumi-text">Головна</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-lumi-text">Відгуки</span>
          </nav>
          <h1 className="section-title">Відгуки клієнтів</h1>
          <p className="text-lumi-muted mt-2">Реальні відгуки від наших клієнток.</p>
        </div>
      </div>

      <div className="page-container py-8">
        <div className={styles.layout}>
          <div className={styles.sidebar}>
            <div className={styles.sidebarSticky}>
              <div className={styles.summaryCard}>
                <h3 className="font-serif font-medium text-lumi-text text-xl mb-6">Загальна оцінка</h3>

                <div className={styles.summaryRatingRow}>
                  <p className={styles.summaryBigRating}>{avg.toFixed(1)}</p>
                  <StarRating rating={Math.round(avg)} />
                  <p className="text-sm text-lumi-muted">На основі {list.length} відгуків</p>
                </div>

                <div className="space-y-2.5">
                  {counts.map(({ rating, count, pct }) => (
                    <div key={rating} className={styles.ratingBarRow}>
                      <span className="text-sm text-lumi-muted w-4 text-right">{rating}</span>
                      <svg className="w-3.5 h-3.5 fill-amber-400 flex-shrink-0" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <div className={styles.ratingBarTrack}>
                        <div className={styles.ratingBarFill} style={{ width: `${pct}%` }} />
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

              <ReviewForm onSubmit={r => setList(prev => [r, ...prev])} />
            </div>
          </div>

          <div className={styles.reviewList}>
            {list.map(r => (
              <div key={r.id} className={styles.reviewCard}>
                <div className={styles.reviewCardHeader}>
                  <div className={styles.reviewCardAuthor}>
                    {r.clientAvatar ? (
                      <img src={r.clientAvatar} alt={r.clientName} className={styles.reviewAvatar} />
                    ) : (
                      <div className={styles.reviewAvatarFallback}>{r.clientName[0]}</div>
                    )}
                    <div>
                      <p className="font-semibold text-lumi-text">{r.clientName}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <StarRating rating={r.rating} />
                        <span className="text-xs text-lumi-muted">{formatDate(r.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  <Quote className="w-5 h-5 text-lumi-blush flex-shrink-0" />
                </div>

                <p className="text-lumi-text leading-relaxed">{r.text}</p>

                {(r.serviceName || r.masterName) && (
                  <div className={styles.reviewTags}>
                    {r.serviceName && <span className={styles.reviewTag}>💅 {r.serviceName}</span>}
                    {r.masterName && <span className={styles.reviewTag}>👩‍🎨 {r.masterName}</span>}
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
