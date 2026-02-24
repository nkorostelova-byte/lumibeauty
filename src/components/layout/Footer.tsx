import Link from 'next/link';
import { Phone, Mail, MapPin, Instagram, Clock } from 'lucide-react';
import { contactInfo } from '@/data/mock';

export default function Footer() {
  return (
    <footer className="bg-lumi-text text-white">
      <div className="page-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4 group">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-lumi-blush to-lumi-rose flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(60 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(120 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(180 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(240 12 12)" />
                  <ellipse cx="12" cy="5" rx="2" ry="3.5" transform="rotate(300 12 12)" />
                  <circle cx="12" cy="12" r="2.5" fill="white" />
                </svg>
              </div>
              <span className="font-serif text-xl font-semibold text-white">LumiBeauty</span>
            </Link>
            <p className="text-white/60 text-sm leading-relaxed mb-6">
              Місце, де краса зустрічається з турботою. Ми підкреслюємо вашу природну красу з любов'ю до деталей.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-lumi-rose transition-colors duration-200"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://t.me"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-lumi-rose transition-colors duration-200"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248l-2.04 9.604c-.15.678-.544.844-1.104.525l-3.063-2.256-1.478 1.422c-.163.163-.3.3-.615.3l.219-3.11 5.66-5.11c.246-.219-.054-.34-.381-.12l-6.99 4.4-3.014-.94c-.655-.204-.668-.655.137-.97l11.762-4.534c.545-.198 1.02.131.847.789z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Навігація</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/', label: 'Головна' },
                { href: '/services', label: 'Послуги' },
                { href: '/masters', label: 'Майстри' },
                { href: '/gallery', label: 'Галерея' },
                { href: '/reviews', label: 'Відгуки' },
                { href: '/contacts', label: 'Контакти' },
                { href: '/booking', label: 'Записатись' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-white/60 hover:text-white text-sm transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Послуги</h4>
            <ul className="space-y-2.5">
              {[
                { href: '/services?category=manicure', label: 'Манікюр' },
                { href: '/services?category=pedicure', label: 'Педикюр' },
                { href: '/services?category=eyebrows', label: 'Брови' },
                { href: '/services?category=lashes', label: 'Вії' },
                { href: '/services?category=haircare', label: 'Стрижки та укладки' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-white/60 hover:text-white text-sm transition-colors duration-200">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Контакти</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-lumi-rose mt-0.5 flex-shrink-0" />
                <span className="text-white/60 text-sm">{contactInfo.address}</span>
              </li>
              <li>
                <a href={`tel:${contactInfo.phone.replace(/\s/g, '')}`} className="flex items-center gap-3 text-white/60 hover:text-white text-sm transition-colors">
                  <Phone className="w-4 h-4 text-lumi-rose flex-shrink-0" />
                  {contactInfo.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${contactInfo.email}`} className="flex items-center gap-3 text-white/60 hover:text-white text-sm transition-colors">
                  <Mail className="w-4 h-4 text-lumi-rose flex-shrink-0" />
                  {contactInfo.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-lumi-rose mt-0.5 flex-shrink-0" />
                <div className="text-white/60 text-sm">
                  <p>{contactInfo.workingHours.weekdays}</p>
                  <p>{contactInfo.workingHours.saturday}</p>
                  <p>{contactInfo.workingHours.sunday}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">
            © 2024 LumiBeauty. Усі права захищені.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-white/40 hover:text-white/70 text-xs transition-colors">
              Політика конфіденційності
            </Link>
            <Link href="/terms" className="text-white/40 hover:text-white/70 text-xs transition-colors">
              Умови використання
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
