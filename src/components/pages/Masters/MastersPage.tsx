// сторінка майстрів
'use client';
import Link from 'next/link';
import { ChevronRight, Star, Award, Clock, X, Calendar, BookOpen, CheckCircle } from 'lucide-react';
import { serviceCategories } from '@/data/mock';
import { useDataStore } from '@/store/dataStore';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { Master } from '@/types';
import styles from './Masters.module.css';

const CERTS: Record<string, string[]> = {
  'master-1': [
    'Сертифікат майстра манікюру (NAILS PRO Academy, 2017)',
    'Nail-art Design Professional (London Beauty School, 2019)',
    'Апаратний манікюр та педикюр (Beauty Expert, 2020)',
    'Гель-лак & Акрил майстерність (BeautyPRO, 2022)',
  ],
  'master-2': [
    'Архітектура та дизайн брів (BrowPro Academy, 2019)',
    'Класичне нарощування вій (LashMaster, 2019)',
    'Volume & Mega-Volume lashes (The Lash Academy, 2020)',
    'Перманентний макіяж — брови (PMU School Ukraine, 2021)',
    'Ламінування та ботокс вій (Beauty Expert, 2022)',
  ],
  'master-3': [
    'Диплом перукаря-стиліста (Vidal Sassoon School, Лондон, 2015)',
    'Техніки фарбування волосся (L\'Oréal Professionnel, 2016)',
    'Balayage & Ombre Masterclass (Wella Professionals, 2018)',
    'Кератинове випрямлення (Brazilian Blowout Certified, 2019)',
    'Сучасні техніки стрижки (Toni&Guy Academy, 2021)',
  ],
  'master-4': [
    'Базовий курс манікюру (Beauty Start, 2021)',
    'Мінімалістичний nail-design (NailArt Studio, 2022)',
    'Архітектура та корекція брів (BrowStyle Academy, 2022)',
    'Гель-лак та зміцнення нігтів (Kodi Professional, 2023)',
  ],
};

const EXPERIENCE: Record<string, { year: string; title: string; place: string }[]> = {
  'master-1': [
    { year: '2017–2019', title: 'Майстер манікюру', place: 'Салон "Краса" — Київ' },
    { year: '2019–2021', title: 'Старший майстер', place: 'Beauty Studio — Київ' },
    { year: '2021–тепер', title: 'Провідний майстер', place: 'LumiBeauty — Київ' },
  ],
  'master-2': [
    { year: '2019–2020', title: 'Майстер брів та вій', place: 'Brow & Lash Bar — Київ' },
    { year: '2020–2022', title: 'Фахівець PMU', place: 'Studio Visage — Київ' },
    { year: '2022–тепер', title: 'Майстер брів/вій', place: 'LumiBeauty — Київ' },
  ],
  'master-3': [
    { year: '2015–2017', title: 'Стиліст-перукар', place: 'Hair Salon Milano — Мілан, Італія' },
    { year: '2017–2019', title: 'Senior Stylist', place: 'Style House — Париж, Франція' },
    { year: '2019–2021', title: 'Провідний стиліст', place: 'Top Hair Salon — Київ' },
    { year: '2021–тепер', title: 'Топ-стиліст', place: 'LumiBeauty — Київ' },
  ],
  'master-4': [
    { year: '2021–2022', title: 'Майстер-стажер', place: 'Beauty Nails Studio — Київ' },
    { year: '2022–2023', title: 'Майстер манікюру та брів', place: 'Nail Bar — Київ' },
    { year: '2023–тепер', title: 'Майстер', place: 'LumiBeauty — Київ' },
  ],
};

function MasterModal({ master, onClose }: { master: Master; onClose: () => void }) {
  const certs = CERTS[master.id] || [];
  const exp = EXPERIENCE[master.id] || [];
  const dayNames = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const workDays = dayNames.filter((_, i) => master.workingDays.includes(i)).join(', ');

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className={styles.modalCloseBtn}>
          <X className="w-4 h-4 text-lumi-muted" />
        </button>

        <div className={styles.modalLayout}>
          <div className={styles.modalPhotoSide}>
            <div className={styles.modalPhoto}>
              <img src={master.avatar} alt={master.name} className={styles.modalPhotoImg} />
              <div className={styles.modalPhotoOverlay} />
              <div className={`${styles.modalNameMobile} md:hidden`}>
                <h2 className="font-serif font-semibold text-xl leading-tight">{master.name}</h2>
              </div>
            </div>
          </div>

          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2 className="font-serif font-semibold text-2xl text-lumi-text leading-tight">{master.name}</h2>
              <div className={styles.modalSpecTags}>
                {master.specializations.map(s => (
                  <span key={s} className={styles.modalSpecTag}>{s}</span>
                ))}
              </div>
            </div>

            <div className={styles.modalStatsRow}>
              <div className={styles.modalStatItem}>
                <div className={styles.modalStatValue}>
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-lumi-text">{master.rating}</span>
                </div>
                <p className="text-xs text-lumi-muted">{master.reviewsCount} відгуків</p>
              </div>
              <div className={styles.modalStatItem}>
                <div className={styles.modalStatValue}>
                  <Award className="w-4 h-4 text-lumi-rose" />
                  <span className="text-lumi-text">{master.experience} р.</span>
                </div>
                <p className="text-xs text-lumi-muted">досвіду</p>
              </div>
              <div className={styles.modalStatItem}>
                <div className={styles.modalStatValue}>
                  <Clock className="w-4 h-4 text-lumi-rose" />
                  <span className="text-lumi-text text-sm">{master.workingHours.start}–{master.workingHours.end}</span>
                </div>
                <p className="text-xs text-lumi-muted">{workDays}</p>
              </div>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalSection}>
                <h3 className={`font-serif ${styles.modalSectionTitle}`}>
                  <BookOpen className="w-4 h-4 text-lumi-rose" />
                  Про майстра
                </h3>
                <p className="text-lumi-muted leading-relaxed">{master.bio}</p>
              </div>

              <div className={styles.modalSection}>
                <h3 className={`font-serif ${styles.modalSectionTitle}`}>
                  <CheckCircle className="w-4 h-4 text-lumi-rose" />
                  Спеціалізація
                </h3>
                <div className="flex flex-wrap gap-2">
                  {master.specializations.map(s => (
                    <span key={s} className="px-4 py-2 bg-lumi-blush/20 text-lumi-rose rounded-full text-sm font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {exp.length > 0 && (
                <div className={styles.modalSection}>
                  <h3 className={`font-serif ${styles.modalSectionTitle}`}>
                    <Calendar className="w-4 h-4 text-lumi-rose" />
                    Досвід роботи
                  </h3>
                  <div className="space-y-3">
                    {exp.map((item, i) => (
                      <div key={i} className={styles.timelineItem}>
                        <div className={styles.timelineDot}>
                          <div className={styles.timelineDotCircle} />
                          {i < exp.length - 1 && <div className={styles.timelineLine} />}
                        </div>
                        <div className="pb-3">
                          <p className="text-xs text-lumi-muted">{item.year}</p>
                          <p className="font-medium text-lumi-text text-sm">{item.title}</p>
                          <p className="text-xs text-lumi-muted">{item.place}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {certs.length > 0 && (
                <div className={styles.modalSection}>
                  <h3 className={`font-serif ${styles.modalSectionTitle}`}>
                    <Award className="w-4 h-4 text-lumi-rose" />
                    Сертифікати та навчання
                  </h3>
                  <ul className="space-y-2">
                    {certs.map((cert, i) => (
                      <li key={i} className={styles.certItem}>
                        <div className={styles.certIconWrap}>
                          <CheckCircle className="w-3 h-3 text-lumi-rose" />
                        </div>
                        <span className="text-sm text-lumi-muted leading-relaxed">{cert}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Link
                href={`/booking?master=${master.id}`}
                className="btn-primary w-full justify-center py-3.5 text-base"
                onClick={onClose}
              >
                Записатись до {master.name.split(' ')[0]}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MasterCard({ master, onClick }: { master: Master; onClick: () => void }) {
  return (
    <div className={`card-hover ${styles.card}`} onClick={onClick}>
      <div className={styles.cardPhoto}>
        <img src={master.avatar} alt={master.name} className={styles.cardPhotoImg} />
        <div className={styles.cardPhotoOverlay} />

        <div className={styles.cardRatingBadge}>
          <svg className="w-3.5 h-3.5 fill-amber-400" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span className="text-xs font-bold text-lumi-text">{master.rating}</span>
        </div>

        <div className={styles.cardNameOverlay}>
          <h3 className="font-serif font-semibold text-xl leading-tight">{master.name}</h3>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {master.specializations.map(s => (
              <span key={s} className={styles.cardSpecTag}>{s}</span>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.cardStats}>
          <div className={styles.cardStatItem}>
            <div className={styles.cardStatIcon}>
              <Award className="w-4 h-4 text-lumi-rose" />
            </div>
            <div>
              <p className="text-xs text-lumi-muted">Досвід</p>
              <p className="text-sm font-semibold text-lumi-text">{master.experience} р.</p>
            </div>
          </div>
          <div className={styles.cardStatItem}>
            <div className={styles.cardStatIcon}>
              <Star className="w-4 h-4 text-lumi-rose" />
            </div>
            <div>
              <p className="text-xs text-lumi-muted">Відгуки</p>
              <p className="text-sm font-semibold text-lumi-text">{master.reviewsCount}</p>
            </div>
          </div>
        </div>

        <p className={styles.cardBio}>{master.bio}</p>

        <div className={styles.cardSchedule}>
          <Clock className="w-3.5 h-3.5" />
          <span>
            {master.workingHours.start}–{master.workingHours.end}
            {' · '}
            {['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
              .filter((_, i) => master.workingDays.includes(i))
              .join(', ')}
          </span>
        </div>

        <div className={styles.cardActions}>
          <button
            onClick={e => { e.stopPropagation(); onClick(); }}
            className="btn-outline flex-1 justify-center text-sm py-2"
          >
            Детальніше
          </button>
          <Link
            href={`/booking?master=${master.id}`}
            className="btn-primary flex-1 justify-center text-sm py-2"
            onClick={e => e.stopPropagation()}
          >
            Записатись
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function MastersPage() {
  const list = useDataStore(s => s.masters).filter(m => m.isActive !== false);
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Master | null>(null);

  const filters = [
    { id: 'all', label: 'Всі майстри' },
    ...serviceCategories.map(c => ({ id: c.id, label: c.name })),
  ];

  const filtered = filter === 'all'
    ? list
    : list.filter(m =>
        m.specializations.some(s =>
          serviceCategories.find(c => c.id === filter)?.name === s
        )
      );

  return (
    <div className={styles.pageWrap}>
      <div className={styles.pageHeader}>
        <div className="page-container py-10">
          <nav className={styles.breadcrumb}>
            <Link href="/" className="hover:text-lumi-text">Головна</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-lumi-text">Майстри</span>
          </nav>
          <h1 className="section-title">Наша команда</h1>
          <p className="text-lumi-muted mt-2 max-w-xl">
            Познайомтесь із нашими талановитими майстрами — клікніть на карточку, щоб дізнатись більше.
          </p>
        </div>
      </div>

      <div className="page-container py-8">
        <div className={styles.filtersRow}>
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                filter === f.id
                  ? 'bg-lumi-rose text-white shadow-pink'
                  : 'bg-white text-lumi-muted hover:bg-lumi-cream hover:text-lumi-text shadow-soft'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <div className={styles.mastersGrid}>
            {filtered.map(master => (
              <MasterCard key={master.id} master={master} onClick={() => setSelected(master)} />
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p className="text-xl mb-2">😔</p>
            <p>Майстрів за цією категорією не знайдено</p>
          </div>
        )}
      </div>

      {selected && (
        <MasterModal master={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
