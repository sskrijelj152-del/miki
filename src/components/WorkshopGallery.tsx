import { GalleryItem, Testimonial } from '../types';
import { RevealBlock, SafeImage } from './MechanicAnimations';

interface WorkshopGalleryProps {
  gallery: GalleryItem[];
  testimonials: Testimonial[];
}

export function WorkshopGallery({
  gallery,
  testimonials,
}: WorkshopGalleryProps) {
  return (
    <section
      id="radionica"
      className="py-20 sm:py-24 bg-[#0D0F12] border-b border-white/10"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <RevealBlock className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-[#E59A1A] mb-2">
            Naša radionica i radovi
          </p>
          <h2
            className="font-display text-4xl sm:text-5xl font-bold text-[#F3F4F6] tracking-tight leading-[1.02] mb-4"
            style={{ textWrap: 'balance' }}
          >
            Čist prostor, uredan alat i dokumentovan svaki zahvat
          </h2>
          <p className="text-sm sm:text-base text-[#B0B7C3] leading-relaxed">
            Povjerenje gradimo urednim radom i transparentnim objašnjenjem onoga što smo
            provjerili i zamijenili na vašem automobilu.
          </p>
        </RevealBlock>

        {/* Gallery 2x2 asymmetric grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
          {gallery.map((item, idx) => (
            <RevealBlock key={item.id} delayMs={idx * 65}>
              <article className="group h-full bg-[#13161B] border border-white/10 rounded-sm overflow-hidden transition-colors hover:border-white/25">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#1A1E25]">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#13161B]/85 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-[#9CA3AF] mb-2">
                    <span className="text-[#E59A1A] font-medium">
                      {item.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.durationLabel}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#F3F4F6] tracking-wide mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#B0B7C3] leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>

        {/* Adjacent attributable customer testimonials */}
        {testimonials.length > 0 && (
          <RevealBlock>
            <div className="pt-12 border-t border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-sm font-medium text-[#E59A1A] mb-1.5">
                    Iskustva vozača
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#F3F4F6] tracking-tight">
                    Riječ klijenata iz Srebrenika i okoline
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {testimonials.map((review) => (
                  <blockquote
                    key={review.id}
                    className="flex flex-col justify-between border-t border-white/15 pt-5"
                  >
                    <p className="text-sm sm:text-[15px] text-[#E5E7EB] leading-relaxed mb-6">
                      “{review.text}”
                    </p>
                    <footer>
                      <p className="text-sm font-semibold text-[#F3F4F6]">
                        {review.author}
                      </p>
                      <p className="text-xs text-[#9CA3AF] mt-0.5">
                        {review.location} · {review.vehicle} · {review.date}
                      </p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </RevealBlock>
        )}
      </div>
    </section>
  );
}
