'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, Users, BarChart3, Settings, LogOut, Plus, Search, ChevronRight, Clock } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useBookingsStore } from '@/store/bookingsStore';
import { services, masters, serviceCategories, galleryItems as galleryItemsData } from '@/data/mock';
import { Image } from 'lucide-react';
import { formatDate, formatPrice, getStatusLabel, getStatusBadgeClass, cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import type { Booking } from '@/types';

type AdminTab = 'dashboard' | 'bookings' | 'services' | 'masters' | 'gallery' | 'clients';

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
    { id: 'gallery', label: 'Галерея', icon: Image },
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
            {activeTab === 'gallery' && <GalleryTab />}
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
  type ServiceItem = typeof services[0];
  const [localServices, setLocalServices] = useState<ServiceItem[]>(services.map(s => ({ ...s })));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<{ name: string; price: number; duration: number }>({ name: '', price: 0, duration: 0 });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newService, setNewService] = useState({ name: '', price: '', duration: '', categoryId: serviceCategories[0].id, description: '' });

  const startEdit = (s: ServiceItem) => {
    setEditingId(s.id);
    setEditData({ name: s.name, price: s.price, duration: s.duration });
  };

  const saveEdit = (id: string) => {
    setLocalServices(prev => prev.map(s => s.id === id ? { ...s, ...editData } : s));
    setEditingId(null);
    toast.success('Послугу оновлено');
  };

  const toggleActive = (id: string) => {
    setLocalServices(prev => prev.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s));
    toast.success('Статус змінено');
  };

  const addService = () => {
    if (!newService.name || !newService.price) { toast.error('Заповніть назву та ціну'); return; }
    const added: ServiceItem = {
      id: `custom-${Date.now()}`,
      categoryId: newService.categoryId,
      name: newService.name,
      description: newService.description,
      duration: parseInt(newService.duration) || 60,
      price: parseInt(newService.price) || 0,
      isActive: true,
    };
    setLocalServices(prev => [...prev, added]);
    setNewService({ name: '', price: '', duration: '', categoryId: serviceCategories[0].id, description: '' });
    setShowAddForm(false);
    toast.success('Послугу додано');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-medium text-lumi-text text-2xl">Послуги</h2>
        <button className="btn-primary text-sm" onClick={() => setShowAddForm(true)}>
          <Plus className="w-4 h-4" /> Додати послугу
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white rounded-2xl shadow-soft p-5 border-2 border-lumi-blush">
          <h3 className="font-medium text-lumi-text mb-4">Нова послуга</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-lumi-muted block mb-1">Назва *</label>
              <input className="input-field" value={newService.name} onChange={e => setNewService(p => ({ ...p, name: e.target.value }))} placeholder="Назва послуги" />
            </div>
            <div>
              <label className="text-xs text-lumi-muted block mb-1">Категорія</label>
              <select className="input-field" value={newService.categoryId} onChange={e => setNewService(p => ({ ...p, categoryId: e.target.value }))}>
                {serviceCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-lumi-muted block mb-1">Ціна (грн) *</label>
              <input className="input-field" type="number" value={newService.price} onChange={e => setNewService(p => ({ ...p, price: e.target.value }))} placeholder="500" />
            </div>
            <div>
              <label className="text-xs text-lumi-muted block mb-1">Тривалість (хв)</label>
              <input className="input-field" type="number" value={newService.duration} onChange={e => setNewService(p => ({ ...p, duration: e.target.value }))} placeholder="60" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-lumi-muted block mb-1">Опис</label>
              <input className="input-field" value={newService.description} onChange={e => setNewService(p => ({ ...p, description: e.target.value }))} placeholder="Опис послуги..." />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={addService} className="btn-primary text-sm">Додати</button>
            <button onClick={() => setShowAddForm(false)} className="btn-outline text-sm">Скасувати</button>
          </div>
        </div>
      )}

      {serviceCategories.map(cat => {
        const catServices = localServices.filter(s => s.categoryId === cat.id);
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
                  <tr key={s.id} className={!s.isActive ? 'opacity-50' : ''}>
                    <td>
                      {editingId === s.id ? (
                        <input className="input-field text-xs py-1 px-2" value={editData.name} onChange={e => setEditData(p => ({ ...p, name: e.target.value }))} />
                      ) : (
                        <span className="font-medium text-lumi-text">{s.name}</span>
                      )}
                    </td>
                    <td>
                      {editingId === s.id ? (
                        <input className="input-field text-xs py-1 px-2 w-20" type="number" value={editData.duration} onChange={e => setEditData(p => ({ ...p, duration: +e.target.value }))} />
                      ) : (
                        <span className="text-lumi-muted">{s.duration} хв</span>
                      )}
                    </td>
                    <td>
                      {editingId === s.id ? (
                        <input className="input-field text-xs py-1 px-2 w-24" type="number" value={editData.price} onChange={e => setEditData(p => ({ ...p, price: +e.target.value }))} />
                      ) : (
                        <span className="font-semibold">{formatPrice(s.price)}</span>
                      )}
                    </td>
                    <td>
                      <span className={cn('badge', s.isActive ? 'badge-confirmed' : 'badge-cancelled')}>
                        {s.isActive ? 'Активна' : 'Неактивна'}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        {editingId === s.id ? (
                          <>
                            <button onClick={() => saveEdit(s.id)} className="text-xs text-emerald-600 font-medium">Зберегти</button>
                            <button onClick={() => setEditingId(null)} className="text-xs text-lumi-muted font-medium">Скасувати</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => startEdit(s)} className="text-xs text-lumi-rose hover:text-lumi-deeprose font-medium">Редагувати</button>
                            <button onClick={() => toggleActive(s.id)} className="text-xs text-lumi-muted hover:text-lumi-text font-medium">
                              {s.isActive ? 'Вимкнути' : 'Увімкнути'}
                            </button>
                          </>
                        )}
                      </div>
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
  type MasterItem = typeof masters[0];
  const [localMasters, setLocalMasters] = useState<MasterItem[]>(masters.map(m => ({ ...m })));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBio, setEditBio] = useState('');
  const [editSpecs, setEditSpecs] = useState('');

  const startEdit = (m: MasterItem) => {
    setEditingId(m.id);
    setEditBio(m.bio);
    setEditSpecs(m.specializations.join(', '));
  };

  const saveEdit = (id: string) => {
    setLocalMasters(prev => prev.map(m => m.id === id
      ? { ...m, bio: editBio, specializations: editSpecs.split(',').map(s => s.trim()).filter(Boolean) }
      : m
    ));
    setEditingId(null);
    toast.success('Профіль оновлено');
  };

  const toggleActive = (id: string) => {
    setLocalMasters(prev => prev.map(m => m.id === id ? { ...m, isActive: !m.isActive } : m));
    toast.success('Статус змінено');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-medium text-lumi-text text-2xl">Майстри</h2>
        <button className="btn-primary text-sm" onClick={() => toast('Додавання: потребує інтеграцію з базою даних')}>
          <Plus className="w-4 h-4" /> Додати майстра
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {localMasters.map(master => (
          <div key={master.id} className={cn('bg-white rounded-2xl shadow-soft p-5', !master.isActive && 'opacity-60')}>
            <div className="flex gap-4 mb-3">
              <img src={master.avatar} alt={master.name} className="w-16 h-16 rounded-2xl object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-lumi-text">{master.name}</p>
                    <p className="text-xs text-lumi-muted mt-0.5">{master.experience} р. досвіду · {master.reviewsCount} відгуків</p>
                  </div>
                  <span className={cn('badge', master.isActive ? 'badge-confirmed' : 'badge-cancelled')}>
                    {master.isActive ? 'Активний' : 'Неактивний'}
                  </span>
                </div>
              </div>
            </div>

            {editingId === master.id ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-lumi-muted block mb-1">Спеціалізація (через кому)</label>
                  <input className="input-field text-sm" value={editSpecs} onChange={e => setEditSpecs(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-lumi-muted block mb-1">Біографія</label>
                  <textarea className="input-field text-sm resize-none" rows={3} value={editBio} onChange={e => setEditBio(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => saveEdit(master.id)} className="btn-primary text-xs py-2">Зберегти</button>
                  <button onClick={() => setEditingId(null)} className="btn-outline text-xs py-2">Скасувати</button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-xs text-lumi-muted line-clamp-2 mb-3">{master.bio}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {master.specializations.map(s => (
                    <span key={s} className="text-xs bg-lumi-blush/20 text-lumi-rose rounded-full px-2 py-0.5">{s}</span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(master)} className="text-xs text-lumi-rose hover:text-lumi-deeprose font-medium">Редагувати біо</button>
                  <button onClick={() => toggleActive(master.id)} className="text-xs text-lumi-muted hover:text-lumi-text font-medium">
                    {master.isActive ? 'Деактивувати' : 'Активувати'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ GALLERY TAB ============
function GalleryTab() {
  const [photos, setPhotos] = useState(galleryItemsData.map(g => ({ ...g })));

  const togglePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
    toast.success('Фото видалено');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif font-medium text-lumi-text text-2xl">Галерея</h2>
        <button className="btn-primary text-sm" onClick={() => toast('Завантаження фото: потребує інтеграцію з хмарою')}>
          <Plus className="w-4 h-4" /> Завантажити фото
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {photos.map(photo => (
          <div key={photo.id} className="group relative bg-white rounded-2xl shadow-soft overflow-hidden">
            <div className="aspect-square overflow-hidden">
              <img src={photo.imageUrl} alt={photo.description} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <div className="p-3">
              <span className="text-xs bg-lumi-cream text-lumi-muted rounded-full px-2 py-0.5">{photo.categoryName}</span>
              <p className="text-xs text-lumi-muted mt-1 truncate">{photo.description}</p>
            </div>
            <button
              onClick={() => togglePhoto(photo.id)}
              className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold"
            >
              ✕
            </button>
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
