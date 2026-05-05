// сторінка галереї
'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronRight, X, ChevronLeft, ChevronRight as NextIcon } from 'lucide-react';
import { serviceCategories } from '@/data/mock';
import { useDataStore, type DataGalleryItem } from '@/store/dataStore';
import { cn } from '@/lib/utils';
import styles from './Gallery.module.css';

function Lightbox({ items, index, onClose, onPrev, onNext }: {
  items: DataGalleryItem[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const item = items[index];

  return (
    <div className={styles.lightboxBackdrop} onClick={onClose}>
      <div className={styles.lightboxInner} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className={styles.lightboxCloseBtn}>
          <X className="w-6 h-6" />
        </button>

        <div className={styles.lightboxImageWrap}>
          <img src={item.imageUrl} alt={item.description} className={styles.lightboxImage} />
        </div>

        <div className={styles.lightboxCaption}>
          <div className={styles.lightboxCaptionRow}>
            <span className={styles.lightboxCategoryBadge}>{item.categoryName}</span>
            {item.masterName && (
              <span className={styles.lightboxMasterLabel}>👩‍🎨 {item.masterName}</span>
            )}
          </div>
          {item.description && (
            <p className={styles.lightboxCaptionText}>{item.description}</p>
          )}
        </div>

        <div className={styles.lightboxNav}>
          <button onClick={onPrev} className={styles.lightboxNavBtn}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={onNext} className={styles.lightboxNavBtn}>
            <NextIcon className="w-5 h-5" />
          </button>
        </div>

        <div className={styles.lightboxCounter}>
          {index + 1} / {items.length}
        </div>
      </div>
    </div>
  );
}

export default function GalleryPage() {
  const items = useDataStore(s => s.gallery);
  const [catFilter, setCatFilter] = useState<string>('all');
  const [masterFilter, setMasterFilter] = useState<string>('all');
  const [lightbox, setLightbox] = useState<number | null>(null);

  const catFilters = [
    { id: 'all', label: 'Всі роботи' },
    ...serviceCategories.map(c => ({ id: c.id, label: c.name })),
  ];

  const masters = Array.from(
    new Set(items.map(g => g.masterName).filter(Boolean))
  );

  const filtered = items
    .filter(g => catFilter === 'all' || g.categoryId === catFilter)
    .filter(g => masterFilter === 'all' || g.masterName === masterFilter);

  const prev = () => setLightbox(i => i !== null ? (i - 1 + filtered.length) % filtered.length : null);
  const next = () => setLightbox(i => i !== null ? (i + 1) % filtered.length : null);

  return (
    <div className={styles.pageWrap}>
      <div className={styles.pageHeader}>
        <div className="page-container py-10">
          <nav className={styles.breadcrumb}>
            <Link href="/" className="hover:text-lumi-text">Головна</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-lumi-text">Галерея</span>
          </nav>
          <h1 className="section-title">Галерея робіт</h1>
          <p className="text-lumi-muted mt-2">Результати наших майстрів — якість, яка говорить сама за себе.</p>
        </div>
      </div>

      <div className="page-container py-8">
        <div className={styles.filtersRow}>
          {catFilters.map(f => (
            <button
              key={f.id}
              onClick={() => setCatFilter(f.id)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                catFilter === f.id
                  ? 'bg-lumi-rose text-white shadow-pink'
                  : 'bg-white text-lumi-muted hover:bg-lumi-cream hover:text-lumi-text shadow-soft'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {masters.length > 0 && (
          <div className={styles.masterFiltersRow}>
            <button
              onClick={() => setMasterFilter('all')}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200',
                masterFilter === 'all'
                  ? 'bg-lumi-text text-white'
                  : 'bg-white text-lumi-muted hover:bg-lumi-cream hover:text-lumi-text shadow-soft'
              )}
            >
              👩‍🎨 Всі майстри
            </button>
            {masters.map(name => (
              <button
                key={name}
                onClick={() => setMasterFilter(name!)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200',
                  masterFilter === name
                    ? 'bg-lumi-text text-white'
                    : 'bg-white text-lumi-muted hover:bg-lumi-cream hover:text-lumi-text shadow-soft'
                )}
              >
                {name}
              </button>
            ))}
          </div>
        )}

        <div className={styles.grid}>
          {filtered.map((item, idx) => (
            <div key={item.id} className={styles.gridItem} onClick={() => setLightbox(idx)}>
              <div className={styles.gridItemInner}>
                <img src={item.imageUrl} alt={item.description} className={styles.gridImage} />
                <div className={styles.gridOverlay} />
                <div className={styles.gridHoverInfo}>
                  <span className={styles.gridCategoryBadge}>{item.categoryName}</span>
                  {item.masterName && (
                    <p className={styles.gridMasterLabel}>👩‍🎨 {item.masterName}</p>
                  )}
                </div>
              </div>
              {item.description && (
                <div className={styles.gridCaption}>
                  <p className={styles.gridCaptionTitle}>{item.description}</p>
                  {item.masterName && (
                    <p className={styles.gridCaptionMaster}>{item.masterName}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className={styles.emptyState}>
            <p className="text-xl mb-2">🖼️</p>
            <p>Фото за цією категорією ще немає</p>
          </div>
        )}
      </div>

      {lightbox !== null && (
        <Lightbox
          items={filtered}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onPrev={prev}
          onNext={next}
        />
      )}
    </div>
  );
}
