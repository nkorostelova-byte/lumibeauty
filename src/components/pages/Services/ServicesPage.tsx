// сторінка послуг
'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ChevronRight, Clock, ArrowRight } from 'lucide-react';
import { serviceCategories, services } from '@/data/mock';
import { formatPrice, formatDuration, cn } from '@/lib/utils';
import { useBookingStore } from '@/store/bookingStore';
import type { Service } from '@/types';
import styles from './Services.module.css';

function ServiceItem({ service, onSelect }: { service: Service; onSelect: (s: Service) => void }) {
  return (
    <div className={`group ${styles.serviceItem}`} onClick={() => onSelect(service)} style={{ cursor: 'pointer' }}>
      <div className={styles.serviceItemLeft}>
        <h3 className="font-medium text-lumi-text group-hover:text-lumi-rose transition-colors">
          {service.name}
        </h3>
        {service.description && (
          <p className="text-lumi-muted text-sm mt-0.5 line-clamp-1">{service.description}</p>
        )}
        <div className="flex items-center gap-3 mt-2">
          <span className="flex items-center gap-1 text-xs text-lumi-muted">
            <Clock className="w-3.5 h-3.5" />
            {formatDuration(service.duration)}
          </span>
        </div>
      </div>
      <div className={styles.serviceItemRight}>
        <div className="text-right">
          <p className="font-semibold text-lumi-text text-lg">{formatPrice(service.price)}</p>
        </div>
        <button className="btn-primary py-2 px-4 text-sm">Обрати</button>
      </div>
    </div>
  );
}

function ServicesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const booking = useBookingStore();

  const [activeCategory, setActiveCategory] = useState(
    searchParams.get('category') || serviceCategories[0].slug
  );

  const cat = serviceCategories.find(c => c.slug === activeCategory) || serviceCategories[0];
  const list = services.filter(s => s.categoryId === activeCategory && s.isActive);

  const handleSelect = (service: Service) => {
    booking.setService(service, cat);
    booking.setStep(2);
    router.push('/booking');
  };

  return (
    <div className={styles.pageWrap}>
      <div className={styles.pageHeader}>
        <div className="page-container py-10">
          <nav className={styles.breadcrumb}>
            <Link href="/" className="hover:text-lumi-text">Головна</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-lumi-text">Послуги</span>
          </nav>
          <h1 className="section-title">Наші послуги</h1>
          <p className="text-lumi-muted mt-2 max-w-xl">
            Оберіть категорію та послугу, яка вам потрібна. Запис онлайн за кілька хвилин.
          </p>
        </div>
      </div>

      <div className="page-container py-8">
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <div className={styles.sidebarInner}>
              <h3 className={styles.sidebarLabel}>Категорії</h3>
              <nav className="flex flex-col gap-1">
                {serviceCategories.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setActiveCategory(c.slug)}
                    className={cn('sidebar-nav-item text-left w-full', activeCategory === c.slug && 'active')}
                  >
                    <span className="text-lg">{c.icon}</span>
                    <span>{c.name}</span>
                    <span className="ml-auto text-xs bg-lumi-cream text-lumi-muted rounded-full px-2 py-0.5">
                      {services.filter(s => s.categoryId === c.id && s.isActive).length}
                    </span>
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          <div className="flex-1">
            <div className={styles.categoryHeader}>
              <div className={styles.categoryIconWrap}>{cat.icon}</div>
              <div>
                <h2 className="text-2xl font-serif font-medium text-lumi-text">{cat.name}</h2>
                <p className="text-lumi-muted text-sm mt-1">{cat.description}</p>
              </div>
            </div>

            <div className={styles.servicesList}>
              {list.map(service => (
                <ServiceItem key={service.id} service={service} onSelect={handleSelect} />
              ))}
            </div>

            <div className={styles.ctaBanner}>
              <p className="text-lumi-text font-medium mb-2">Не знайшли потрібне?</p>
              <p className="text-lumi-muted text-sm mb-4">Зв'яжіться з нами, і ми підберемо найкращий варіант для вас</p>
              <Link href="/contacts" className="btn-secondary">
                Зв'язатись <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.loadingState}>
          <div className="animate-pulse text-lumi-muted">Завантаження...</div>
        </div>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}
