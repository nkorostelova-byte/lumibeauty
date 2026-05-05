// сторінка онлайн-запису
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, ChevronRight, ChevronLeft, Clock, Star, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { useBookingStore } from '@/store/bookingStore';
import { useBookingsStore } from '@/store/bookingsStore';
import { useAuthStore } from '@/store/authStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { useDataStore } from '@/store/dataStore';
import { serviceCategories, generateTimeSlots } from '@/data/mock';
import { formatPrice, formatDuration, formatDate, cn, generateCalendarDays, MONTHS_UK, WEEKDAYS_UK } from '@/lib/utils';
import type { Service, Master } from '@/types';
import styles from './Booking.module.css';

const STEPS = [
  { id: 1, label: 'Послуга' },
  { id: 2, label: 'Майстер' },
  { id: 3, label: 'Дата' },
  { id: 4, label: 'Час' },
  { id: 5, label: 'Підтвердження' },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className={styles.stepIndicator}>
      {STEPS.map((step, idx) => (
        <div key={step.id} className={styles.stepItem}>
          <div className={styles.stepCircleWrap}>
            <div className={cn(
              styles.stepCircle,
              step.id < current ? styles.done : step.id === current ? styles.active : styles.pending
            )}>
              {step.id < current ? <Check className="w-4 h-4" /> : step.id}
            </div>
            <span className={cn(styles.stepLabel, step.id === current ? styles.active : styles.inactive)}>
              {step.label}
            </span>
          </div>
          {idx < STEPS.length - 1 && (
            <div className={cn(styles.stepConnector, step.id < current ? styles.done : styles.pending)} />
          )}
        </div>
      ))}
    </div>
  );
}

function BookingSummary() {
  const { selectedService, selectedCategory, selectedMaster, selectedDate, selectedTime } = useBookingStore();
  if (!selectedService && !selectedMaster && !selectedDate) return null;

  return (
    <div className={styles.summaryCard}>
      <h3 className={`font-serif ${styles.summaryTitle}`}>Ваш запис</h3>
      <div className="space-y-3">
        {selectedService && (
          <div className={styles.summaryRowFirst}>
            <div className={styles.summaryIcon}>{selectedCategory?.icon}</div>
            <div>
              <p className="text-xs text-lumi-muted">Послуга</p>
              <p className="text-sm font-medium text-lumi-text">{selectedService.name}</p>
              <p className="text-xs text-lumi-muted mt-0.5">
                {formatDuration(selectedService.duration)} · {formatPrice(selectedService.price)}
              </p>
            </div>
          </div>
        )}
        {selectedMaster && (
          <div className={styles.summaryRow}>
            <img src={selectedMaster.avatar} alt={selectedMaster.name} className={styles.summaryMasterImg} />
            <div>
              <p className="text-xs text-lumi-muted">Майстер</p>
              <p className="text-sm font-medium text-lumi-text">{selectedMaster.name}</p>
            </div>
          </div>
        )}
        {selectedDate && (
          <div className={styles.summaryRow}>
            <div className={styles.summaryIcon}>
              <Calendar className="w-4 h-4 text-lumi-rose" />
            </div>
            <div>
              <p className="text-xs text-lumi-muted">Дата{selectedTime && ' та час'}</p>
              <p className="text-sm font-medium text-lumi-text">
                {formatDate(selectedDate)}{selectedTime && ` о ${selectedTime}`}
              </p>
            </div>
          </div>
        )}
        {selectedService && (
          <div className={styles.summaryPriceRow}>
            <span className="text-sm text-lumi-muted">Вартість:</span>
            <span className="font-semibold text-lumi-text">{formatPrice(selectedService.price)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function Step1({ onNext }: { onNext: () => void }) {
  const [activeCat, setActiveCat] = useState<string>(serviceCategories[0].id);
  const { setService } = useBookingStore();
  const allServices = useDataStore(s => s.services);

  const cat = serviceCategories.find(c => c.id === activeCat)!;
  const list = allServices.filter(s => s.categoryId === activeCat && s.isActive);

  const select = (service: Service) => { setService(service, cat); onNext(); };

  return (
    <div>
      <h2 className="text-xl font-serif font-medium text-lumi-text mb-6">Оберіть послугу</h2>
      <div className={styles.categoryTabs}>
        {serviceCategories.map(c => (
          <button
            key={c.id}
            onClick={() => setActiveCat(c.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all',
              activeCat === c.id
                ? 'bg-lumi-rose text-white shadow-pink'
                : 'bg-lumi-cream text-lumi-muted hover:bg-lumi-beige hover:text-lumi-text'
            )}
          >
            <span>{c.icon}</span> {c.name}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {list.map(service => (
          <div key={service.id} className={styles.serviceRow} onClick={() => select(service)}>
            <div className="flex-1">
              <p className="font-medium text-lumi-text group-hover:text-lumi-rose transition-colors">{service.name}</p>
              {service.description && <p className="text-xs text-lumi-muted mt-0.5 line-clamp-1">{service.description}</p>}
              <div className="flex items-center gap-1 mt-1.5 text-xs text-lumi-muted">
                <Clock className="w-3 h-3" />
                {formatDuration(service.duration)}
              </div>
            </div>
            <div className={styles.serviceRowPrice}>
              <p className="font-semibold text-lumi-text">{formatPrice(service.price)}</p>
              <p className={styles.serviceRowHint}>Обрати →</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Step2({ onNext }: { onNext: () => void }) {
  const { selectedCategory, setMaster } = useBookingStore();
  const allMasters = useDataStore(s => s.masters);

  const list = allMasters.filter(m => {
    if (m.isActive === false) return false;
    if (!selectedCategory) return true;
    return m.specializations.includes(selectedCategory.name);
  });

  const select = (master: Master) => { setMaster(master); onNext(); };

  return (
    <div>
      <h2 className="text-xl font-serif font-medium text-lumi-text mb-6">Оберіть майстра</h2>
      <div className={styles.mastersGrid}>
        {list.map(master => (
          <div key={master.id} className={styles.masterRow} onClick={() => select(master)}>
            <img src={master.avatar} alt={master.name} className={styles.masterRowImg} />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-lumi-text">{master.name}</p>
              <p className="text-xs text-lumi-muted mt-0.5 line-clamp-1">{master.specializations.join(', ')}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-xs font-semibold text-lumi-text">{master.rating}</span>
                </div>
                <span className="text-xs text-lumi-muted">· {master.experience} р. досвіду</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Step3({ onNext }: { onNext: () => void }) {
  const { setDate, selectedMaster } = useBookingStore();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const days = generateCalendarDays(year, month);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const isWorking = (day: number) => {
    const d = new Date(year, month, day);
    return selectedMaster?.workingDays.includes(d.getDay()) ?? true;
  };

  const select = (day: number) => {
    const date = new Date(year, month, day);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (date < today || !isWorking(day)) return;
    setDate(`${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
    onNext();
  };

  const today = new Date();

  return (
    <div>
      <h2 className="text-xl font-serif font-medium text-lumi-text mb-6">Оберіть дату</h2>
      <div className={styles.calendarWrap}>
        <div className={styles.calendarHeader}>
          <button onClick={prevMonth} className={styles.calendarNavBtn}>
            <ChevronLeft className="w-4 h-4 text-lumi-muted" />
          </button>
          <h3 className="font-serif font-medium text-lumi-text text-lg">
            {MONTHS_UK[month]} {year}
          </h3>
          <button onClick={nextMonth} className={styles.calendarNavBtn}>
            <ChevronRight className="w-4 h-4 text-lumi-muted" />
          </button>
        </div>
        <div className={styles.calendarGrid}>
          {WEEKDAYS_UK.map(wd => (
            <div key={wd} className={styles.calendarWeekday}>{wd}</div>
          ))}
        </div>
        <div className={styles.calendarGrid}>
          {days.map((day, idx) => {
            if (!day) return <div key={idx} />;
            const d = new Date(year, month, day);
            const isToday = d.toDateString() === today.toDateString();
            const todayStart = new Date(today); todayStart.setHours(0, 0, 0, 0);
            const disabled = d < todayStart || !isWorking(day);
            return (
              <button
                key={idx}
                onClick={() => !disabled && select(day)}
                className={cn('calendar-day w-full', disabled ? 'disabled' : '', isToday ? 'today' : '')}
              >
                {day}
              </button>
            );
          })}
        </div>
        {selectedMaster && (
          <div className={styles.calendarFooter}>
            Майстер приймає: {['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
              .filter((_, i) => selectedMaster.workingDays.includes(i))
              .join(', ')}
            {' · '}{selectedMaster.workingHours.start}–{selectedMaster.workingHours.end}
          </div>
        )}
      </div>
    </div>
  );
}

function Step4({ onNext }: { onNext: () => void }) {
  const { selectedDate, selectedMaster, selectedTime, setTime } = useBookingStore();
  const allBookings = useBookingsStore(s => s.bookings);

  if (!selectedDate || !selectedMaster) return null;

  const slots = generateTimeSlots(selectedDate, selectedMaster.id, allBookings);
  const select = (time: string) => { setTime(time); onNext(); };

  return (
    <div>
      <h2 className="text-xl font-serif font-medium text-lumi-text mb-2">Оберіть час</h2>
      <p className="text-lumi-muted text-sm mb-6">{formatDate(selectedDate)}</p>
      <div className={styles.timeSlotsGrid}>
        {slots.map(slot => (
          <button
            key={slot.time}
            onClick={() => slot.available && select(slot.time)}
            disabled={!slot.available}
            className={cn('time-slot', slot.available ? (selectedTime === slot.time ? 'selected' : 'available') : 'busy')}
          >
            {slot.time}
            {!slot.available && <span className="block text-[10px] opacity-70">зайнято</span>}
          </button>
        ))}
      </div>
      {slots.every(s => !s.available) && (
        <div className={styles.noSlotsState}>
          <p className="text-2xl mb-2">😔</p>
          <p>На цей день немає вільних слотів</p>
          <p className="text-sm mt-1">Спробуйте обрати інший день</p>
        </div>
      )}
    </div>
  );
}

function Step5({ onConfirm }: { onConfirm: () => void }) {
  const store = useBookingStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [emailErr, setEmailErr] = useState('');
  const [phoneErr, setPhoneErr] = useState('');

  const handlePhone = (val: string) => {
    const cleaned = val.replace(/[^\d+()\-\s]/g, '');
    setPhone(cleaned);
    setPhoneErr(cleaned && cleaned.replace(/[^\d]/g, '').length < 10 ? 'Введіть коректний номер телефону' : '');
  };

  const handleEmail = (val: string) => {
    setEmail(val);
    setEmailErr(val && !val.includes('@') ? 'Email повинен містити символ @' : '');
  };

  const submit = () => {
    const n = name.trim(), p = phone.trim(), e = email.trim();
    if (!n) { toast.error("Введіть ваше ім'я"); return; }
    if (!p) { toast.error('Введіть номер телефону'); return; }
    if (p.replace(/[^\d]/g, '').length < 10) { toast.error('Введіть коректний номер телефону'); return; }
    if (e && !e.includes('@')) { toast.error('Email повинен містити символ @'); return; }
    if (!agreed) { toast.error('Підтвердіть згоду з правилами'); return; }
    store.setClientInfo({ clientName: n, clientPhone: p, clientEmail: e, notes: notes.trim() });
    onConfirm();
  };

  const { selectedService, selectedCategory, selectedMaster, selectedDate, selectedTime } = store;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-serif font-medium text-lumi-text">Підтвердіть запис</h2>

      <div className={styles.confirmSummary}>
        <h3 className="font-medium text-lumi-text text-sm uppercase tracking-wider mb-3">Деталі запису</h3>
        <div className={styles.confirmSummaryGrid}>
          <div>
            <p className={styles.confirmSummaryLabel}>Послуга</p>
            <p className={styles.confirmSummaryValue}>{selectedService?.name}</p>
          </div>
          <div>
            <p className={styles.confirmSummaryLabel}>Категорія</p>
            <p className={styles.confirmSummaryValue}>{selectedCategory?.name}</p>
          </div>
          <div>
            <p className={styles.confirmSummaryLabel}>Майстер</p>
            <p className={styles.confirmSummaryValue}>{selectedMaster?.name}</p>
          </div>
          <div>
            <p className={styles.confirmSummaryLabel}>Тривалість</p>
            <p className={styles.confirmSummaryValue}>{selectedService && formatDuration(selectedService.duration)}</p>
          </div>
          <div>
            <p className={styles.confirmSummaryLabel}>Дата</p>
            <p className={styles.confirmSummaryValue}>{selectedDate && formatDate(selectedDate)}</p>
          </div>
          <div>
            <p className={styles.confirmSummaryLabel}>Час</p>
            <p className={styles.confirmSummaryValue}>{selectedTime}</p>
          </div>
        </div>
        <div className={styles.confirmPriceRow}>
          <span className="text-lumi-muted text-sm">Вартість:</span>
          <span className="font-bold text-lumi-text text-lg">{selectedService && formatPrice(selectedService.price)}</span>
        </div>
      </div>

      <div>
        <h3 className="font-medium text-lumi-text mb-4">Ваші дані</h3>
        <div className={styles.confirmFormGrid}>
          <div>
            <label className={styles.confirmFormLabel}>Ім'я та прізвище *</label>
            <input className="input-field" placeholder="Наприклад: Анна Мороз" value={name} onChange={e => setName(e.target.value)} autoComplete="off" />
          </div>
          <div>
            <label className={styles.confirmFormLabel}>Телефон *</label>
            <input
              className={cn('input-field', phoneErr && 'border-red-400 focus:ring-red-200')}
              placeholder="+38 (0__) ___-__-__"
              value={phone}
              onChange={e => handlePhone(e.target.value)}
              inputMode="tel"
              type="tel"
              autoComplete="off"
            />
            {phoneErr && <p className="text-xs text-red-500 mt-1">{phoneErr}</p>}
          </div>
          <div className={styles.confirmFormFullWidth}>
            <label className={styles.confirmFormLabel}>Email</label>
            <input
              type="text"
              inputMode="email"
              className={cn('input-field', emailErr && 'border-red-400 focus:ring-red-200')}
              placeholder="your@email.com"
              value={email}
              onChange={e => handleEmail(e.target.value)}
              autoComplete="off"
            />
            {emailErr && <p className="text-xs text-red-500 mt-1">{emailErr}</p>}
          </div>
          <div className={styles.confirmFormFullWidth}>
            <label className={styles.confirmFormLabel}>Коментар (необов'язково)</label>
            <textarea className="input-field resize-none" rows={3} placeholder="Алергія на матеріали, побажання..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        </div>
      </div>

      <div className={styles.checkboxRow} onClick={() => setAgreed(!agreed)}>
        <div className={cn(styles.checkbox, agreed ? styles.checked : styles.unchecked)}>
          {agreed && <Check className="w-3 h-3 text-white" />}
        </div>
        <p className="text-sm text-lumi-muted">
          Я погоджуюсь з{' '}
          <Link href="/privacy" className="text-lumi-rose hover:underline">політикою конфіденційності</Link>
          {' '}та{' '}
          <Link href="/terms" className="text-lumi-rose hover:underline">правилами салону</Link>
        </p>
      </div>

      <button onClick={submit} className="btn-primary w-full justify-center py-4 text-base">
        Підтвердити запис <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function SuccessPopup({ onClose, onGoBookings }: { onClose: () => void; onGoBookings: () => void }) {
  const { selectedService, selectedMaster, selectedDate, selectedTime } = useBookingStore();
  return (
    <div className={styles.successBackdrop}>
      <div className={`${styles.successBox} animate-slide-up`}>
        <div className={styles.successIcon}>
          <Check className="w-10 h-10 text-lumi-rose" />
        </div>
        <h2 className="text-2xl font-serif font-medium text-lumi-text mb-3">Запис підтверджено!</h2>
        <div className={styles.successSummary}>
          {selectedService && (
            <div className={styles.successSummaryRow}>
              <span className="text-lumi-muted">Послуга:</span>
              <span className="font-medium text-lumi-text">{selectedService.name}</span>
            </div>
          )}
          {selectedMaster && (
            <div className={styles.successSummaryRow}>
              <span className="text-lumi-muted">Майстер:</span>
              <span className="font-medium text-lumi-text">{selectedMaster.name}</span>
            </div>
          )}
          {selectedDate && (
            <div className={styles.successSummaryRow}>
              <span className="text-lumi-muted">Дата:</span>
              <span className="font-medium text-lumi-text">{formatDate(selectedDate)}</span>
            </div>
          )}
          {selectedTime && (
            <div className={styles.successSummaryRow}>
              <span className="text-lumi-muted">Час:</span>
              <span className="font-medium text-lumi-text">{selectedTime}</span>
            </div>
          )}
        </div>
        <p className="text-sm text-lumi-muted mb-6">🌸 Вітаємо! Очікуємо на вас у визначений час.</p>
        <div className="flex flex-col gap-3">
          <button onClick={onGoBookings} className="btn-primary w-full justify-center">Мої записи</button>
          <button onClick={onClose} className="btn-outline w-full justify-center">На головну</button>
        </div>
      </div>
    </div>
  );
}

function RoleBlocked({ role }: { role: string }) {
  const link = role === 'admin' ? '/dashboard/admin' : '/dashboard/master';
  return (
    <div className={styles.blockedWrap}>
      <div className={styles.blockedBox}>
        <div className="text-5xl mb-6">🚫</div>
        <h2 className="font-serif text-2xl font-medium text-lumi-text mb-3">
          {role === 'admin' ? 'Адміністратори' : 'Майстри'} не можуть бронювати
        </h2>
        <p className="text-lumi-muted mb-6">
          {role === 'admin'
            ? 'Адміністратори можуть створювати записи через адмін-панель.'
            : 'Майстри не можуть записуватись як клієнти. Перегляньте свій розклад.'}
        </p>
        <Link href={link} className="btn-primary justify-center">Перейти до кабінету</Link>
      </div>
    </div>
  );
}

function AuthRequired() {
  return (
    <div className={styles.blockedWrap}>
      <div className={styles.blockedBox}>
        <div className="text-5xl mb-6">🔐</div>
        <h2 className="font-serif text-2xl font-medium text-lumi-text mb-3">
          Увійдіть, щоб записатися
        </h2>
        <p className="text-lumi-muted mb-6">
          Для онлайн-запису необхідно увійти до свого акаунту або зареєструватися.
        </p>
        <div className={styles.blockedActions}>
          <Link href="/auth/login?redirect=/booking" className="btn-primary justify-center py-3">Увійти</Link>
          <Link href="/auth/register?redirect=/booking" className="btn-outline justify-center py-3">Зареєструватися</Link>
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  const store = useBookingStore();
  const bookings = useBookingsStore();
  const { user } = useAuthStore();
  const notifications = useNotificationsStore();
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const { step, nextStep, prevStep, selectedService, selectedMaster, selectedDate, selectedTime } = store;
  const canBack = step > 1 && !success;

  const confirm = () => {
    if (!selectedService || !selectedMaster || !selectedDate || !selectedTime) return;
    const booking = bookings.addBooking({
      clientId: user?.id || 'guest',
      clientName: store.clientName,
      clientPhone: store.clientPhone,
      masterId: selectedMaster.id,
      masterName: selectedMaster.name,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      categoryName: store.selectedCategory?.name || '',
      date: selectedDate,
      time: selectedTime,
      duration: selectedService.duration,
      price: selectedService.price,
      status: 'confirmed',
      notes: store.notes,
    });
    notifications.createBookingReminders(booking);
    setSuccess(true);
    toast.success('Запис успішно створено!');
  };

  if (mounted && user && (user.role === 'admin' || user.role === 'master')) {
    return <RoleBlocked role={user.role} />;
  }

  if (mounted && !user) {
    return <AuthRequired />;
  }

  return (
    <div className={styles.pageWrap}>
      <div className="page-container">
        <div className={styles.pageTitle}>
          <h1 className="section-title">Онлайн-запис</h1>
          <p className="text-lumi-muted mt-2">Запишіться до салону за кілька простих кроків</p>
        </div>

        <StepIndicator current={step} />

        <div className={styles.layout}>
          <div>
            <div className={styles.mainCard}>
              {step === 1 && <Step1 onNext={nextStep} />}
              {step === 2 && <Step2 onNext={nextStep} />}
              {step === 3 && <Step3 onNext={nextStep} />}
              {step === 4 && <Step4 onNext={nextStep} />}
              {step === 5 && <Step5 onConfirm={confirm} />}
              {canBack && (
                <button onClick={prevStep} className={styles.backBtn}>
                  <ChevronLeft className="w-4 h-4" /> Назад
                </button>
              )}
            </div>
          </div>
          <div>
            <BookingSummary />
          </div>
        </div>
      </div>

      {success && (
        <SuccessPopup
          onClose={() => { store.reset(); router.push('/'); }}
          onGoBookings={() => { store.reset(); router.push('/dashboard/client'); }}
        />
      )}
    </div>
  );
}
