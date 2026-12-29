import { ArrowRight, Phone } from 'lucide-react';
import { ShopInfo } from '../types';
import { HERO_IMAGE } from '../data/defaultData';
import { GearAssembly, SafeImage } from './MechanicAnimations';

interface HeroProps {
  shopInfo: ShopInfo;
  onNavigateBook: () => void;
}

export function Hero({ shopInfo, onNavigateBook }: HeroProps) {
  const cleanTel = shopInfo.phone.replace(/\s+/g, '');

  return (
    <section id="pocetna" className="relative overflow-hidden border-b border-white/10">
      {/* Optional quiet workshop announcement strip */}
      {shopInfo.announcementEnabled && shopInfo.announcement.trim() && (
        <div className="bg-[#151921] border-b border-white/[0.08]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm text-[#D1D5DB]">
            <p className="truncate">{shopInfo.announcement}</p>
            <a
              href="#kontakt"
              className="text-[#E59A1A] hover:text-[#F5AA28] font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              Rezerviši termin
            </a>
          </div>
        </div>
      )}

      {/* Dominant 16:9 workshop hero visual */}
      <div className="relative min-h-[540px] lg:min-h-[640px] flex items-end">
        <SafeImage
          src={HERO_IMAGE}
          alt="Moderna automehaničarska radionica Autoservis Miki u Srebreniku sa vozilom na hidrauličnoj dizalici"
          className="absolute inset-0 w-full h-full object-cover object-center"
          fallbackTitle="Autoservis Miki — Srebrenik"
        />

        {/* Measured scrim for crisp WCAG AA contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0D0F12] via-[#0D0F12]/72 to-[#0D0F12]/38"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0D0F12]/90 via-[#0D0F12]/48 to-transparent"
          aria-hidden="true"
        />

        {/* Interlocking precision gear SVG accent */}
        <GearAssembly className="hidden lg:block absolute right-10 top-10 w-64 h-52 opacity-75" />

        {/* Foreground hero statement */}
        <div className="relative z-10 max-w-[1240px] w-full mx-auto px-5 sm:px-8 pt-24 pb-12 sm:pb-16">
          <div className="max-w-2xl animate-lift-enter">
            <p className="text-sm font-medium text-[#E59A1A] tracking-wide mb-3">
              {shopInfo.city} · Mehanika, dijagnostika i održavanje vozila
            </p>

            <h1
              className="font-display font-bold text-[#F3F4F6] tracking-tight leading-[0.98] mb-5"
              style={{
                fontSize: 'clamp(2.5rem, 5.4vw, 4.5rem)',
                textWrap: 'balance',
              }}
            >
              Precizan autoservis kojem Srebrenik vjeruje
            </h1>

            <p className="text-base sm:text-lg text-[#D1D5DB] leading-relaxed max-w-xl mb-8">
              Od računarske dijagnostike i malog servisa do velikog servisa, kočnica i ovjesa.
              Jasan dogovor prije početka radova i provjereni dijelovi uz pisanu garanciju.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onNavigateBook}
                className="torque-btn inline-flex items-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A1A]"
              >
                Zakaži termin u servisu
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={`tel:${cleanTel}`}
                className="inline-flex items-center gap-2.5 px-5 py-3.5 text-sm sm:text-base font-medium text-[#F3F4F6] bg-[#14181F]/85 hover:bg-[#1E242E] border border-white/15 rounded-sm transition-colors whitespace-nowrap shrink-0 font-mono-num"
              >
                <Phone className="w-4 h-4 text-[#E59A1A]" />
                {shopInfo.phone}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column workshop facts strip below hero split */}
      <div className="bg-[#111419] border-t border-white/10">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
          <div className="py-5 pr-4 lg:pr-6">
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#F3F4F6] tabular-nums">
              {shopInfo.experienceYears}
            </p>
            <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1">
              Godina iskustva u struci
            </p>
          </div>
          <div className="py-5 pl-4 lg:px-6">
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#F3F4F6] tabular-nums">
              {shopInfo.completedJobs}
            </p>
            <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1">
              Servisiranih vozila u radionici
            </p>
          </div>
          <div className="py-5 pr-4 lg:px-6">
            <p className="font-display text-3xl sm:text-4xl font-bold text-[#F3F4F6] tabular-nums">
              {shopInfo.warrantyMonths} mj.
            </p>
            <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1">
              Garancija na ugrađene dijelove i rad
            </p>
          </div>
          <div className="py-5 pl-4 lg:pl-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#E59A1A] tabular-nums leading-tight mt-0.5">
              {shopInfo.hoursWeekday}
            </p>
            <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1">
              Radni dan · Subota {shopInfo.hoursSaturday}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
