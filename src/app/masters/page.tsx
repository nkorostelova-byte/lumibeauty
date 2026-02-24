'use client';
import Link from 'next/link';
import { ChevronRight, Star, Award, Clock } from 'lucide-react';
import { masters, serviceCategories } from '@/data/mock';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { Master } from '@/types';

function MasterCard({ master }: { master: Master }) {
  return (
    <div className="card-hover overflow-hidden group">
      {/* Photo */}
      <div className="relative aspect-[4/5] overflow-hidden">
        <img
          src={master.avatar}
          alt={master.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Rating badge */}
        <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-soft">
          <svg className="w-3.5 h-3.5 fill-amber-400" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span className="text-xs font-bold text-lumi-text">{master.rating}</span>
        </div>

        {/* Name overlay */}
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h3 className="font-serif font-semibold text-xl leading-tight">{master.name}</h3>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {master.specializations.map((spec) => (
              <span key={spec} className="text-xs bg-white/20 backdrop-blur-sm rounded-full px-2.5 py-1">
                {spec}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-5">
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-lumi-cream flex items-center justify-center flex-shrink-0">
              <Award className="w-4 h-4 text-lumi-rose" />
            </div>
            <div>
              <p className="text-xs text-lumi-muted">Досвід</p>
              <p className="text-sm font-semibold text-lumi-text">{master.experience} р.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-lumi-cream flex items-center justify-center flex-shrink-0">
              <Star className="w-4 h-4 text-lumi-rose" />
            </div>
            <div>
              <p className="text-xs text-lumi-muted">Відгуки</p>
              <p className="text-sm font-semibold text-lumi-text">{master.reviewsCount}</p>
            </div>
          </div>
        </div>

        <p className="text-lumi-muted text-sm leading-relaxed line-clamp-2 mb-4">
          {master.bio}
        </p>

        <div className="flex items-center gap-2 mb-4 text-xs text-lumi-muted">
          <Clock className="w-3.5 h-3.5" />
          <span>
            {master.workingHours.start}–{master.workingHours.end}
            {' · '}
            {['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
              .filter((_, i) => master.workingDays.includes(i))
              .join(', ')}
          </span>
        </div>

        <Link
          href={`/booking?master=${master.id}`}
          className="btn-primary w-full justify-center"
        >
          Записатись
        </Link>
      </div>
    </div>
  );
}

export default function MastersPage() {
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const filters = [
    { id: 'all', label: 'Всі майстри' },
    ...serviceCategories.map(c => ({ id: c.id, label: c.name })),
  ];

  const filteredMasters = activeFilter === 'all'
    ? masters
    : masters.filter(m =>
        m.specializations.some(s =>
          serviceCategories.find(c => c.id === activeFilter)?.name === s
        )
      );

  return (
    <div className="bg-lumi-milk min-h-screen">
      {/* Page Header */}
      <div className="bg-white border-b border-lumi-border">
        <div className="page-container py-10">
          <nav className="flex items-center gap-2 text-sm text-lumi-muted mb-4">
            <Link href="/" className="hover:text-lumi-text">Головна</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-lumi-text">Майстри</span>
          </nav>
          <h1 className="section-title">Наша команда</h1>
          <p className="text-lumi-muted mt-2 max-w-xl">
            Познайомтесь із нашими талановитими майстрами — кожен із них є справжнім фахівцем своєї справи.
          </p>
        </div>
      </div>

      <div className="page-container py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                activeFilter === filter.id
                  ? 'bg-lumi-rose text-white shadow-pink'
                  : 'bg-white text-lumi-muted hover:bg-lumi-cream hover:text-lumi-text shadow-soft'
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Masters Grid */}
        {filteredMasters.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMasters.map((master) => (
              <MasterCard key={master.id} master={master} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-lumi-muted">
            <p className="text-xl mb-2">😔</p>
            <p>Майстрів за цією категорією не знайдено</p>
          </div>
        )}
      </div>
    </div>
  );
}
