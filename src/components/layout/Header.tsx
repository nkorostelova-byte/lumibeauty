'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Menu, X, User, LogOut, ChevronDown, Sun, Moon, Bell } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { cn, getInitials } from '@/lib/utils';

const navLinks = [
  { href: '/', label: 'Головна' },
  { href: '/services', label: 'Послуги' },
  { href: '/masters', label: 'Майстри' },
  { href: '/gallery', label: 'Галерея' },
  { href: '/reviews', label: 'Відгуки' },
  { href: '/contacts', label: 'Контакти' },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Use null user until mounted to prevent hydration mismatch
  const currentUser = mounted ? user : null;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const { isDark, toggleTheme } = useThemeStore();
  const unreadCount = useNotificationsStore(s => s.getUnreadCount());

  const getDashboardLink = () => {
    if (!currentUser) return '/auth/login';
    if (currentUser.role === 'admin') return '/dashboard/admin';
    if (currentUser.role === 'master') return '/dashboard/master';
    return '/dashboard/client';
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    router.push('/');
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-soft border-b border-lumi-border/50'
            : 'bg-white/90 backdrop-blur-sm'
        )}
      >
        <div className="page-container">
          <div className="flex items-center justify-between h-16 md:h-18">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-lumi-blush to-lumi-rose flex items-center justify-center shadow-pink group-hover:shadow-hover transition-all duration-300">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  {/* Narcissus/daffodil flower */}
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(60 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(120 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(180 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(240 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(300 12 12)" />
                  <circle cx="12" cy="12" r="2.5" fill="white" />
                  <circle cx="12" cy="12" r="1.2" fill="rgba(232,165,165,0.6)" />
                </svg>
              </div>
              <span className="font-serif text-xl font-semibold text-lumi-text group-hover:text-lumi-rose transition-colors duration-200">
                LumiBeauty
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                    pathname === link.href
                      ? 'text-lumi-rose bg-lumi-blush/30'
                      : 'text-lumi-muted hover:text-lumi-text hover:bg-lumi-cream'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden lg:flex items-center gap-3">
              {currentUser ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-lumi-cream transition-all duration-200"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-lumi-blush to-lumi-rose flex items-center justify-center text-white text-xs font-semibold">
                      {getInitials(currentUser!.name)}
                    </div>
                    <span className="text-sm font-medium text-lumi-text max-w-24 truncate"> {currentUser!.name.split(' ')[0]}</span>
                    <ChevronDown className={cn('w-4 h-4 text-lumi-muted transition-transform', isUserMenuOpen && 'rotate-180')} />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-hover border border-lumi-border/50 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-lumi-border">
                        <p className="text-sm font-semibold text-lumi-text truncate">{currentUser!.name}</p>
                        <p className="text-xs text-lumi-muted truncate">{currentUser!.email}</p>
                      </div>
                      <Link
                        href={getDashboardLink()}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-lumi-muted hover:bg-lumi-cream hover:text-lumi-text transition-colors"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <User className="w-4 h-4" />
                        Мій кабінет
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Вийти
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/auth/login" className="btn-ghost text-sm">
                  Увійти
                </Link>
              )}

              {/* Dark mode toggle */}
              <button
                onClick={toggleTheme}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-lumi-cream transition-colors"
                title={isDark ? 'Світла тема' : 'Темна тема'}
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-lumi-muted" />}
              </button>

              {/* Notifications bell (for logged-in clients) */}
              {currentUser && currentUser.role === 'client' && (
                <Link
                  href="/dashboard/client"
                  className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-lumi-cream transition-colors"
                  title="Нотифікації"
                >
                  <Bell className="w-4 h-4 text-lumi-muted" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-lumi-rose text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
              )}

              <Link
                href={currentUser ? '/booking' : '/auth/login?redirect=/booking'}
                className="btn-primary"
              >
                Записатись
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-lumi-cream transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-lumi-text" />
              ) : (
                <Menu className="w-5 h-5 text-lumi-text" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-lumi-border animate-fade-in">
            <div className="page-container py-4">
              <nav className="flex flex-col gap-1 mb-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'px-4 py-3 rounded-2xl text-sm font-medium transition-all',
                      pathname === link.href
                        ? 'text-lumi-rose bg-lumi-blush/30'
                        : 'text-lumi-muted hover:text-lumi-text hover:bg-lumi-cream'
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>

              <div className="flex flex-col gap-2 pt-3 border-t border-lumi-border">
                {currentUser ? (
                  <>
                    <Link href={getDashboardLink()} className="btn-outline w-full justify-center">
                      Мій кабінет
                    </Link>
                    <button onClick={handleLogout} className="btn-ghost w-full justify-center text-red-500">
                      Вийти
                    </button>
                  </>
                ) : (
                  <Link href="/auth/login" className="btn-outline w-full justify-center">
                    Увійти
                  </Link>
                )}
                <Link
                  href={currentUser ? '/booking' : '/auth/login?redirect=/booking'}
                  className="btn-primary w-full justify-center"
                >
                  Записатись
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Spacer */}
      <div className="h-16 md:h-18" />

      {/* Click outside to close user menu */}
      {isUserMenuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsUserMenuOpen(false)}
        />
      )}
    </>
  );
}
