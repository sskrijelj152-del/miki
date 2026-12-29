import { useState } from 'react';
import {
  PistonEngineSchematic,
  RevealBlock,
  TachometerGauge,
} from './MechanicAnimations';

const STEPS = [
  {
    index: '01',
    title: 'Prijem i vizuelni pregled',
    duration: '15 – 20 min',
    cycleSpeed: 2.0,
    percent: 25,
    description:
      'Saslušamo simptome koje ste primijetili, podižemo vozilo na dizalicu i provjeravamo ključne sklopove sigurnosti prije izrade ponude.',
  },
  {
    index: '02',
    title: 'Računarska dijagnostika i ponuda',
    duration: '30 – 45 min',
    cycleSpeed: 1.45,
    percent: 50,
    description:
      'Očitavamo greške i žive parametre rada motora. Javljamo vam tačan uzrok kvara, cijenu dijelova i vrijeme potrebno za završetak.',
  },
  {
    index: '03',
    title: 'Ugradnja dijelova i servis',
    duration: 'Po dogovoru',
    cycleSpeed: 1.0,
    percent: 75,
    description:
      'Radimo isključivo prema odobrenoj ponudi koristeći provjerene dijelove i propisane momente zatezanja. Stari dijelovi su dostupni na uvid.',
  },
  {
    index: '04',
    title: 'Probna vožnja i predaja vozila',
    duration: '15 min',
    cycleSpeed: 0.72,
    percent: 100,
    description:
      'Resetujemo servisne intervale, brišemo memorisane greške, testiramo vozilo i predajemo vam jasnu evidenciju urađenog servisa.',
  },
];

export function ProcessSection() {
  const [activeStep, setActiveStep] = useState(0);
  const current = STEPS[activeStep];

  return (
    <section
      id="proces"
      className="py-20 sm:py-24 bg-[#111419] workshop-grid border-b border-white/10"
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Interactive numbered workflow */}
          <div className="lg:col-span-6">
            <RevealBlock>
              <p className="text-sm font-medium text-[#E59A1A] mb-2">
                Kako radimo
              </p>
              <h2
                className="font-display text-4xl sm:text-5xl font-bold text-[#F3F4F6] tracking-tight leading-[1.02] mb-4"
                style={{ textWrap: 'balance' }}
              >
                Svaki popravak ima jasan redoslijed bez iznenađenja
              </h2>
              <p className="text-sm sm:text-base text-[#B0B7C3] leading-relaxed mb-8">
                Odaberite fazu rada da pogledate kako izgleda tok servisa u našoj radionici.
              </p>
            </RevealBlock>

            <div className="divide-y divide-white/10 border-t border-b border-white/10">
              {STEPS.map((step, idx) => {
                const isActive = idx === activeStep;
                return (
                  <button
                    key={step.index}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`w-full text-left py-5 px-3 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E59A1A] ${
                      isActive ? 'bg-[#181D25]' : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4 mb-1.5">
                      <h3 className="font-display text-2xl font-semibold tracking-wide flex items-baseline gap-3">
                        <span
                          className={`font-mono-num text-sm ${
                            isActive ? 'text-[#E59A1A]' : 'text-[#9CA3AF]'
                          }`}
                        >
                          {step.index}.
                        </span>
                        <span
                          className={
                            isActive ? 'text-[#F3F4F6]' : 'text-[#C7CDD6]'
                          }
                        >
                          {step.title}
                        </span>
                      </h3>
                      <span className="font-mono-num text-xs text-[#9CA3AF] whitespace-nowrap shrink-0">
                        {step.duration}
                      </span>
                    </div>

                    {isActive && (
                      <p className="text-sm text-[#B0B7C3] leading-relaxed pl-8 pt-1">
                        {step.description}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Live synchronized mechanical schematic & tachometer */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-5">
            <RevealBlock delayMs={80}>
              <PistonEngineSchematic
                activeStep={activeStep}
                speedSeconds={current.cycleSpeed}
              />

              <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-5 rounded-md border border-white/10 bg-[#0D0F12] p-5">
                <TachometerGauge percent={current.percent} />
                <div className="flex-1 text-center sm:text-left">
                  <p className="text-xs text-[#9CA3AF] mb-1">
                    Trenutni korak · {current.index} od 04
                  </p>
                  <p className="font-display text-2xl font-bold text-[#F3F4F6] mb-1.5">
                    {current.title}
                  </p>
                  <p className="text-sm text-[#B0B7C3] leading-relaxed">
                    {current.description}
                  </p>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </div>
    </section>
  );
}
