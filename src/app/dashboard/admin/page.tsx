'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, Users, BarChart3, Settings, LogOut, Plus, Search, ChevronRight, Clock } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useBookingsStore } from '@/store/bookingsStore';
import { services, masters, serviceCategories } from '@/data/mock';
import { formatDate, formatPrice, getStatusLabel, getStatusBadgeClass, cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import type { Booking } from '@/types';

type AdminTab = 'dashboard' | 'bookings' | 'services' | 'masters' | 'clients';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const allBookings = useBookingsStore(s => s.bookings);
  const updateStatus = useBookingsStore(s => s.updateStatus);
  const cancelBooking = useBookingsStore(s => s.cancelBooking);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return <div className="min-h-screen bg-lumi-milk" />;

  if (!user || user.role !== 'admin') {
    router.push('/auth/login');
    return null;
  }

  const today = new Date().toISOString().split('T')[0];
  const todayBookings = allBookings.filter(b => b.date === today);
  const pendingCount = allBookings.filter(b => b.status === 'pending').length;
  const totalRevenue = allBookings.filter(b => b.status === 'completed').reduce((s, b) => s + b.price, 0);

  const filteredBookings = allBookings.filter(b =>
    !searchQuery ||
    b.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.masterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.serviceName.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const navItems: { id: AdminTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'dashboard', label: 'Дашборд', icon: BarChart3 },
    { id: 'bookings', label: 'Записи', icon: Calendar, badge: pendingCount },
    { id: 'services', label: 'Послуги', icon: Settings },
    { id: 'masters', label: 'Майстри', icon: Users },
    { id: 'clients', label: 'Клієнти', icon: Users },
  ];

  return (
    <div className="bg-lumi-milk min-h-screen">
      {/* Admin Header */}
      <div className="bg-lumi-text text-white sticky top-0 z-40">
        <div className="page-container">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-lumi-rose flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(60 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(120 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(180 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(240 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(300 12 12)" />
                  <circle cx="12" cy="12" r="2.5" fill="white" />
                </svg>
              </div>
              <span className="font-serif text-white font-semibold">LumiBeauty</span>
              <span className="text-white/40 text-sm hidden sm:block">· Адмін-панель</span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/" className="text-white/60 hover:text-white text-sm transition-colors hidden sm:block">
                Сайт ↗
              </Link>
              <button onClick={() => { logout(); router.push('/'); }} className="flex items-center gap-1.5 text-white/60 hover:text-white text-sm transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="page-container py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className="w-full lg:w-56 flex-shrink-0">
            <div className="bg-white rounded-3xl shadow-soft p-4">
              <nav className="flex flex-col gap-1">
                {navItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={cn('sidebar-nav-item text-left w-full', activeTab === item.id && 'active')}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                    {item.badge && item.badge > 0 && (
                      <span className="ml-auto text-xs bg-lumi-rose text-white rounded-full w-5 h-5 flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {activeTab === 'dashboard' && (
              <DashboardTab
                allBookings={allBookings}
                todayBookings={todayBookings}
                pendingCount={pendingCount}
                totalRevenue={totalRevenue}
                updateStatus={updateStatus}
              />
            )}
            {activeTab === 'bookings' && (
              <BookingsTab
                bookings={filteredBookings}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                updateStatus={updateStatus}
                cancelBooking={cancelBooking}
              />
            )}
            {activeTab === 'services' && <ServicesTab />}
            {activeTab === 'masters' && <MastersTab />}
            {activeTab === 'clients' && <ClientsTab bookings={allBookings} />}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ DASHBOARD TAB ============
function DashboardTab({ allBookings, todayBookings, pendingCount, totalRevenue, updateStatus }: any) {
  const statsCards = [
    { label: 'Записів сьогодні', value: todayBookings.length, icon: Calendar, color: 'bg-blue-50 text-blue-600' },
    { label: 'Очікують підтвердження', value: pendingCount, icon: Clock, color: 'bg-amber-50 text-amber-600' },
    { label: 'Всього записів', value: allBookings.length, icon: BarChart3, color: 'bg-lumi-blush/40 text-lumi-rose' },
    { label: 'Дохід (завершені)', value: formatPrice(totalRevenue), icon: ChevronRight, color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="font-serif font-medium text-lumi-text text-2xl">Дашборд</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl shadow-soft p-5">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', card.color)}>
              <card.icon className="w-5 h-5" />
            </div>
            <p className="text-xl font-bold text-lumi-text">{card.value}</p>
            <p className="text-xs text-lumi-muted mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Today's bookings */}
      <div className="bg-white rounded-2xl shadow-soft p-5">
        <h3 className="font-medium text-lumi-text mb-4">Записи на сьогодні ({todayBookings.length})</h3>
        {todayBookings.length === 0 ? (
          <p className="text-lumi-muted text-sm text-center py-4">Сьогодні записів немає</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr><th>Час</th><th>Клієнт</th><th>Послуга</th><th>Майстер</th><th>Статус</th><th>Дії</th></tr>
              </thead>
              <tbody>
                {todayBookings.map((b: Booking) => (
                  <tr key={b.id}>
                    <td className="font-medium">{b.time}</td>
                    <td>{b.clientName}</td>
                    <td className="text-lumi-muted">{b.serviceName}</td>
                    <td className="text-lumi-muted">{b.masterName}</td>
                    <td><span className={getStatusBadgeClass(b.status)}>{getStatusLabel(b.status)}</span></td>
                    <td>
                      {b.status === 'pending' && (
                        <button
                          onClick={() => { updateStatus(b.id, 'confirmed'); toast.success('Підтверджено'); }}
                          className="text-xs text-emerald-600 hover:text-emerald-800 font-medium"
                        >
                          Підтвердити
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick stats by category */}
      <div className="bg-white rounded-2xl shadow-soft p-5">
        <h3 className="font-medium text-lumi-text mb-4">Записи по категоріях</h3>
        <div className="space-y-3">
          {serviceCategories.map(cat => {
            const count = allBookings.filter((b: Booking) => b.categoryName === cat.name).length;
            const pct = allBookings.length > 0 ? Math.round((count / allBookings.length) * 100) : 0;
            return (
              <div key={cat.id} className="flex items-center gap-3">
                <span className="text-lg w-7">{cat.icon}</span>
                <span className="text-sm text-lumi-text w-32 flex-shrink-0">{cat.name}</span>
                <div className="flex-1 bg-lumi-cream rounded-full h-2">
                  <div className="h-full bg-lumi-rose rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-sm text-lumi-muted w-8 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============ BOOKINGS TAB ============
function BookingsTab({ bookings, searchQuery, setSearchQuery, updateStatus, cancelBooking }: any) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-medium text-lumi-text text-2xl">Всі записи</h2>
        <Link href="/booking" className="btn-primary text-sm">
          <Plus className="w-4 h-4" /> Новий запис
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-lumi-muted" />
        <input
          className="input-field pl-11"
          placeholder="Пошук по клієнту, майстру, послузі..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Дата/Час</th>
                <th>Клієнт</th>
                <th>Послуга</th>
                <th>Майстер</th>
                <th>Ціна</th>
                <th>Статус</th>
                <th>Дії</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b: Booking) => (
                <tr key={b.id}>
                  <td>
                    <p className="font-medium text-lumi-text">{b.time}</p>
                    <p className="text-xs text-lumi-muted">{formatDate(b.date)}</p>
                  </td>
                  <td>
                    <p className="font-medium">{b.clientName}</p>
                    <p className="text-xs text-lumi-muted">{b.clientPhone}</p>
                  </td>
                  <td className="text-lumi-muted">{b.serviceName}</td>
                  <td className="text-lumi-muted">{b.masterName}</td>
                  <td className="font-semibold">{formatPrice(b.price)}</td>
                  <td><span className={getStatusBadgeClass(b.status)}>{getStatusLabel(b.status)}</span></td>
                  <td>
                    <div className="flex gap-2">
                      {b.status === 'pending' && (
                        <button onClick={() => { updateStatus(b.id, 'confirmed'); toast.success('Підтверджено'); }} className="text-xs text-emerald-600 hover:text-emerald-800 font-medium">
                          ✓ Підтвердити
                        </button>
                      )}
                      {b.status === 'confirmed' && (
                        <button onClick={() => { updateStatus(b.id, 'completed'); toast.success('Позначено як завершене'); }} className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                          ✓ Завершити
                        </button>
                      )}
                      {(b.status === 'pending' || b.status === 'confirmed') && (
                        <button onClick={() => { cancelBooking(b.id); toast.success('Скасовано'); }} className="text-xs text-red-400 hover:text-red-600 font-medium">
                          ✗ Скасувати
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {bookings.length === 0 && (
          <p className="text-center text-lumi-muted py-10">Записів не знайдено</p>
        )}
      </div>
    </div>
  );
}

// ============ SERVICES TAB ============
function ServicesTab() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-medium text-lumi-text text-2xl">Послуги</h2>
        <button className="btn-primary text-sm" onClick={() => toast('Функція додавання послуги (демо)')}>
          <Plus className="w-4 h-4" /> Додати послугу
        </button>
      </div>

      {serviceCategories.map(cat => {
        const catServices = services.filter(s => s.categoryId === cat.id);
        return (
          <div key={cat.id} className="bg-white rounded-2xl shadow-soft overflow-hidden">
            <div className="flex items-center gap-3 p-4 border-b border-lumi-border bg-lumi-milk">
              <span className="text-xl">{cat.icon}</span>
              <h3 className="font-medium text-lumi-text">{cat.name}</h3>
              <span className="text-xs text-lumi-muted ml-auto">{catServices.length} послуг</span>
            </div>
            <table className="admin-table">
              <tbody>
                {catServices.map(s => (
                  <tr key={s.id}>
                    <td className="font-medium text-lumi-text">{s.name}</td>
                    <td className="text-lumi-muted text-xs hidden md:table-cell">{s.description}</td>
                    <td className="text-lumi-muted">{s.duration} хв</td>
                    <td className="font-semibold">{formatPrice(s.price)}</td>
                    <td>
                      <button onClick={() => toast('Редагування (демо)')} className="text-xs text-lumi-rose hover:text-lumi-deeprose font-medium">
                        Редагувати
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

// ============ MASTERS TAB ============
function MastersTab() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-medium text-lumi-text text-2xl">Майстри</h2>
        <button className="btn-primary text-sm" onClick={() => toast('Функція додавання майстра (демо)')}>
          <Plus className="w-4 h-4" /> Додати майстра
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {masters.map(master => (
          <div key={master.id} className="bg-white rounded-2xl shadow-soft p-5 flex gap-4">
            <img src={master.avatar} alt={master.name} className="w-16 h-16 rounded-2xl object-cover flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-lumi-text">{master.name}</p>
                  <p className="text-xs text-lumi-muted mt-0.5">{master.specializations.join(', ')}</p>
                </div>
                <div className="flex items-center gap-1 bg-amber-50 rounded-full px-2 py-0.5">
                  <svg className="w-3 h-3 fill-amber-400" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="text-xs font-semibold text-amber-700">{master.rating}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-3">
                <span className="text-xs text-lumi-muted">{master.experience} р. досвіду</span>
                <span className="text-xs text-lumi-muted">·</span>
                <span className="text-xs text-lumi-muted">{master.reviewsCount} відгуків</span>
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => toast('Редагування (демо)')} className="text-xs text-lumi-rose hover:text-lumi-deeprose font-medium">
                  Редагувати
                </button>
                <button onClick={() => toast('Розклад (демо)')} className="text-xs text-lumi-muted hover:text-lumi-text font-medium">
                  Розклад
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ CLIENTS TAB ============
function ClientsTab({ bookings }: { bookings: Booking[] }) {
  const uniqueClients = Array.from(
    new Map(bookings.map(b => [b.clientId, { id: b.clientId, name: b.clientName, phone: b.clientPhone }])).values()
  );

  return (
    <div className="space-y-4">
      <h2 className="font-serif font-medium text-lumi-text text-2xl">Клієнти ({uniqueClients.length})</h2>
      <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
        <table className="admin-table">
          <thead>
            <tr><th>Клієнт</th><th>Телефон</th><th>Записів</th><th>Витрачено</th></tr>
          </thead>
          <tbody>
            {uniqueClients.map(client => {
              const clientBookings = bookings.filter(b => b.clientId === client.id);
              const spent = clientBookings.filter(b => b.status === 'completed').reduce((s, b) => s + b.price, 0);
              return (
                <tr key={client.id}>
                  <td className="font-medium text-lumi-text">{client.name}</td>
                  <td className="text-lumi-muted">{client.phone}</td>
                  <td>{clientBookings.length}</td>
                  <td className="font-semibold">{formatPrice(spent)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
