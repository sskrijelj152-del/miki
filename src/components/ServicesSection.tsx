import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ServiceCategory, ServiceItem } from '../types';
import { RevealBlock, SafeImage } from './MechanicAnimations';

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectService: (serviceId: string) => void;
}

const CATEGORIES: Array<'Sve usluge' | ServiceCategory> = [
  'Sve usluge',
  'Mehanika',
  'Dijagnostika',
  'Kočnice i ovjes',
  'Klima i ulje',
];

export function ServicesSection({
  services,
  onSelectService,
}: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'Sve usluge' | ServiceCategory>(
    'Sve usluge'
  );

  const filtered =
    activeCategory === 'Sve usluge'
      ? services
      : services.filter((s) => s.category === activeCategory);

  const featured = filtered.filter((s) => s.featured && s.imageUrl);
  const regular = filtered.filter((s) => !featured.includes(s));

  return (
    <section
      id="usluge"
      className="py-20 sm:py-24 bg-[#0D0F12] border-b border-white/10"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#E59A1A] mb-2">
              Usluge i cjenovnik
            </p>
            <h2
              className="font-display text-4xl sm:text-5xl font-bold text-[#F3F4F6] tracking-tight leading-[1.02]"
              style={{ textWrap: 'balance' }}
            >
              Kompletno održavanje vašeg vozila na jednom mjestu
            </h2>
          </div>

          {/* Interactive category filter controls */}
          <div
            className="flex items-center gap-1 p-1 bg-[#14181F] border border-white/10 rounded-sm overflow-x-auto max-w-full"
            role="tablist"
            aria-label="Filtriraj usluge po kategoriji"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E59A1A] text-[#0D0F12]'
                      : 'text-[#B0B7C3] hover:text-[#F3F4F6] hover:bg-white/[0.04]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </RevealBlock>

        {/* Featured asymmetric image-backed services */}
        {featured.length > 0 && (
          <div
            className={`grid gap-6 mb-8 ${
              featured.length === 1
                ? 'grid-cols-1'
                : featured.length === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {featured.map((service, idx) => (
              <RevealBlock
                key={service.id}
                delayMs={idx * 70}
                className={
                  featured.length === 3 && idx === 0
                    ? 'md:col-span-2 lg:col-span-1'
                    : ''
                }
              >
                <article className="group h-full flex flex-col bg-[#13161B] border border-white/10 rounded-sm overflow-hidden transition-colors duration-200 hover:border-[#E59A1A]/55">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#1A1E25]">
                    <SafeImage
                      src={service.imageUrl}
                      alt={service.title}
                      fallbackTitle={service.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#13161B] via-transparent to-transparent"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex-1 flex flex-col p-6">
                    <div className="flex items-center gap-2 text-xs text-[#9CA3AF] mb-2">
                      <span className="font-mono-num text-[#E59A1A]">
                        {service.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{service.duration}</span>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-[#F3F4F6] tracking-wide mb-2.5">
                      {service.title}
                    </h3>

                    <p className="text-sm text-[#B0B7C3] leading-relaxed mb-6 flex-1">
                      {service.description}
                    </p>

                    <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#9CA3AF]">Okvirna cijena</p>
                        <p className="font-mono-num text-lg font-semibold text-[#F3F4F6]">
                          {service.priceNote}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectService(service.id)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E59A1A] hover:text-[#F5AA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Zakaži ovu uslugu
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>
        )}

        {/* Clean structured price list rows for remaining services */}
        {regular.length > 0 && (
          <RevealBlock className="border-t border-white/10">
            <div className="divide-y divide-white/[0.08]">
              {regular.map((service) => (
                <div
                  key={service.id}
                  className="group py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start md:items-center transition-colors hover:bg-white/[0.02] px-2 -mx-2 rounded-sm"
                >
                  <div className="md:col-span-5">
                    <div className="flex items-center gap-2 text-xs text-[#9CA3AF] mb-1">
                      <span className="font-mono-num text-[#E59A1A]">
                        {service.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{service.duration}</span>
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#F3F4F6] tracking-wide">
                      {service.title}
                    </h3>
                  </div>

                  <p className="md:col-span-4 text-sm text-[#B0B7C3] leading-relaxed">
                    {service.description}
                  </p>

                  <div className="md:col-span-3 flex md:flex-col md:items-end justify-between items-center gap-2 w-full">
                    <span className="font-mono-num text-lg font-semibold text-[#F3F4F6]">
                      {service.priceNote}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.id)}
                      className="inline-flex items-center gap-1 text-sm font-medium text-[#E59A1A] hover:text-[#F5AA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Odaberi za termin
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </RevealBlock>
        )}

        <p className="mt-8 text-xs sm:text-sm text-[#9CA3AF]">
          Navedene cijene su okvirne i zavise od marke, modela i odabranog proizvođača dijelova.
          Tačnu ponudu uvijek potvrđujemo prije početka bilo kakvih radova.
        </p>
      </div>
    </section>
  );
}
