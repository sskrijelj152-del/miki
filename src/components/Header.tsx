import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  shopName: string;
  onOpenAdmin: () => void;
  onNavigateBook: () => void;
}

export function Header({ shopName, onOpenAdmin, onNavigateBook }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '#usluge', label: 'Usluge' },
    { href: '#proces', label: 'Proces' },
    { href: '#radionica', label: 'Radionica' },
    { href: '#kontakt', label: 'Kontakt' },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#0D0F12]/95 backdrop-blur-md border-b border-white/10'
          : 'bg-[#0D0F12]/80 backdrop-blur-sm border-b border-white/[0.06]'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#pocetna"
          onClick={() => setMenuOpen(false)}
          className="font-display text-2xl font-bold tracking-wide text-[#F3F4F6] hover:text-[#E59A1A] transition-colors whitespace-nowrap shrink-0"
        >
          {shopName}
        </a>

        {/* Zone 2: 5 clean single-line text links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B0B7C3]">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#F3F4F6] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#E59A1A] after:transition-all after:duration-200 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="relative py-1 hover:text-[#E59A1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateBook}
            className="hidden sm:inline-flex torque-btn items-center justify-center px-4 py-2 text-sm font-semibold text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A1A]"
          >
            Zakaži termin
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm border border-white/10 text-[#F3F4F6] hover:border-[#E59A1A] transition-colors cursor-pointer"
            aria-label={menuOpen ? 'Zatvori meni' : 'Otvori meni'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#111419] px-5 py-4 space-y-1">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block py-3 text-base font-medium text-[#E5E7EB] border-b border-white/[0.06] hover:text-[#E59A1A]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenAdmin();
            }}
            className="block w-full text-left py-3 text-base font-medium text-[#E5E7EB] border-b border-white/[0.06] hover:text-[#E59A1A]"
          >
            Admin panel
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onNavigateBook();
            }}
            className="mt-4 w-full py-3 text-sm font-semibold text-[#0D0F12] bg-[#E59A1A] rounded-sm"
          >
            Zakaži termin
          </button>
        </div>
      )}
    </header>
  );
}
