'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { galleryItems, serviceCategories } from '@/data/mock';
import { cn } from '@/lib/utils';

export default function GalleryPage() {
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const filters = [
    { id: 'all', label: 'Всі роботи' },
    ...serviceCategories.map(c => ({ id: c.id, label: c.name })),
  ];

  const filtered = activeFilter === 'all'
    ? galleryItems
    : galleryItems.filter(g => g.categoryId === activeFilter);

  return (
    <div className="bg-lumi-milk min-h-screen">
      <div className="bg-white border-b border-lumi-border">
        <div className="page-container py-10">
          <nav className="flex items-center gap-2 text-sm text-lumi-muted mb-4">
            <Link href="/" className="hover:text-lumi-text">Головна</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-lumi-text">Галерея</span>
          </nav>
          <h1 className="section-title">Галерея робіт</h1>
          <p className="text-lumi-muted mt-2">Результати наших майстрів — якість, яка говорить сама за себе.</p>
        </div>
      </div>

      <div className="page-container py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                activeFilter === f.id
                  ? 'bg-lumi-rose text-white shadow-pink'
                  : 'bg-white text-lumi-muted hover:bg-lumi-cream hover:text-lumi-text shadow-soft'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {filtered.map((item) => (
            <div key={item.id} className="group relative overflow-hidden rounded-2xl break-inside-avoid shadow-soft hover:shadow-hover transition-all duration-300">
              <img
                src={item.imageUrl}
                alt={item.description}
                className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <span className="inline-block bg-lumi-rose/90 text-white text-xs px-2.5 py-1 rounded-full mb-1">
                  {item.categoryName}
                </span>
                {item.description && (
                  <p className="text-white text-sm font-medium leading-snug">{item.description}</p>
                )}
                {item.masterName && (
                  <p className="text-white/70 text-xs mt-1">{item.masterName}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-lumi-muted">
            <p className="text-xl mb-2">🖼️</p>
            <p>Фото за цією категорією ще немає</p>
          </div>
        )}
      </div>
    </div>
  );
}
