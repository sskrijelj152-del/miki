import { Lock } from 'lucide-react';
import { ShopInfo } from '../types';

interface FooterProps {
  shopInfo: ShopInfo;
  onOpenAdmin: () => void;
}

export function Footer({ shopInfo, onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-[#090B0E] border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row justify-between gap-8">
        <div className="max-w-sm">
          <p className="font-display text-2xl font-bold text-[#F3F4F6] tracking-wide">
            {shopInfo.name}
          </p>
          <p className="text-sm text-[#9CA3AF] mt-2 leading-relaxed">
            {shopInfo.address}
          </p>
          <p className="text-sm font-mono-num text-[#D1D5DB] mt-1">
            {shopInfo.phone}
          </p>
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-3 items-start text-sm text-[#9CA3AF]">
          <a href="#usluge" className="hover:text-[#F3F4F6] transition-colors">
            Usluge
          </a>
          <a href="#proces" className="hover:text-[#F3F4F6] transition-colors">
            Proces rada
          </a>
          <a href="#radionica" className="hover:text-[#F3F4F6] transition-colors">
            Radionica
          </a>
          <a href="#kontakt" className="hover:text-[#F3F4F6] transition-colors">
            Kontakt
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-[#D1D5DB] hover:text-[#E59A1A] transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Admin panel
          </button>
        </div>
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B7280]">
          <p>
            © {new Date().getFullYear()} {shopInfo.name}, {shopInfo.city}. Sva prava zadržana.
          </p>
          <p>
            Pon – Pet {shopInfo.hoursWeekday} · Subota {shopInfo.hoursSaturday}
          </p>
        </div>
      </div>
    </footer>
  );
}
