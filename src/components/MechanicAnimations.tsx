import React, { useEffect, useRef, useState } from 'react';
import { Wrench } from 'lucide-react';

/**
 * Scroll-driven precision caliper bar fixed along the top edge.
 */
export function ScrollCaliperBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const next = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
        setProgress(next);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-white/5 pointer-events-none"
      aria-hidden="true"
    >
      <div
        className="h-full bg-[#E59A1A] origin-left transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/**
 * Generates an accurate SVG gear path centered at (0, 0).
 */
function buildGearPath(
  outerRadius: number,
  innerRadius: number,
  teeth: number,
  holeRadius: number
): string {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    const p = [
      [Math.cos(a0) * innerRadius, Math.sin(a0) * innerRadius],
      [Math.cos(a1) * innerRadius, Math.sin(a1) * innerRadius],
      [Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius],
      [Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius],
      [Math.cos(a4) * innerRadius, Math.sin(a4) * innerRadius],
    ];
    pts.push(
      p
        .map(([x, y], idx) =>
          `${i === 0 && idx === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
        )
        .join(' ')
    );
  }
  // Center bore cutout (even-odd fill rule)
  pts.push(
    `M ${holeRadius} 0 A ${holeRadius} ${holeRadius} 0 1 0 ${-holeRadius} 0 A ${holeRadius} ${holeRadius} 0 1 0 ${holeRadius} 0 Z`
  );
  return pts.join(' ') + ' Z';
}

const BIG_GEAR_PATH = buildGearPath(68, 56, 16, 22);
const SMALL_GEAR_PATH = buildGearPath(42, 33, 10, 13);
const TINY_GEAR_PATH = buildGearPath(26, 20, 8, 8);

/**
 * Interlocking precision gear assembly that smoothly counter-rotates
 * and responds subtly to page scrolling.
 */
export function GearAssembly({ className = '' }: { className?: string }) {
  const [scrollAngle, setScrollAngle] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setScrollAngle(window.scrollY * 0.14);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 240 190"
        className="w-full h-full overflow-visible"
        fill="none"
      >
        {/* Subtle technical axis ticks */}
        <line x1="20" y1="96" x2="225" y2="96" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
        <line x1="90" y1="12" x2="90" y2="178" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />

        {/* Primary Drive Gear */}
        <g transform={`translate(90 96) rotate(${scrollAngle.toFixed(1)})`}>
          <g className="animate-gear-cw">
            <path
              d={BIG_GEAR_PATH}
              fillRule="evenodd"
              fill="rgba(255,255,255,0.035)"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1.2"
            />
            <circle cx="0" cy="0" r="42" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="6 6" />
            {[0, 90, 180, 270].map((deg) => (
              <circle
                key={deg}
                cx={Math.cos((deg * Math.PI) / 180) * 38}
                cy={Math.sin((deg * Math.PI) / 180) * 38}
                r="6"
                fill="#0D0F12"
                stroke="rgba(229,154,26,0.45)"
                strokeWidth="1"
              />
            ))}
          </g>
        </g>

        {/* Secondary Counter-Rotating Gear */}
        <g transform={`translate(174 60) rotate(${(-scrollAngle * 1.6 + 14).toFixed(1)})`}>
          <g className="animate-gear-ccw">
            <path
              d={SMALL_GEAR_PATH}
              fillRule="evenodd"
              fill="rgba(229,154,26,0.09)"
              stroke="rgba(229,154,26,0.58)"
              strokeWidth="1.2"
            />
            <circle cx="0" cy="0" r="22" stroke="rgba(229,154,26,0.3)" strokeWidth="1" />
          </g>
        </g>

        {/* Tertiary Idler Gear */}
        <g transform={`translate(166 138) rotate(${(scrollAngle * 2.1 + 8).toFixed(1)})`}>
          <g className="animate-gear-slow">
            <path
              d={TINY_GEAR_PATH}
              fillRule="evenodd"
              fill="rgba(255,255,255,0.04)"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.1"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * Interactive 4-cylinder inline engine schematic with animated pistons,
 * spark timing flashes, moving timing belt, and rotating camshaft pulleys.
 */
export function PistonEngineSchematic({
  activeStep,
  speedSeconds = 1.4,
}: {
  activeStep: number;
  speedSeconds?: number;
}) {
  const stepNames = ['Prijem i inspekcija', 'Dijagnostika senzora', 'Precizni zahvat', 'Završno testiranje'];
  const rpmReadout = [820, 1450, 2180, 3200][activeStep] ?? 850;
  const activeCyl = activeStep;

  return (
    <div
      className="relative rounded-md border border-white/10 bg-[#111419] p-5 sm:p-6 overflow-hidden"
      style={{ '--engine-cycle': `${speedSeconds}s` } as React.CSSProperties}
    >
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3 mb-5">
        <div>
          <p className="text-xs text-[#9CA3AF]">Presjek motora · 4-cilindrični ciklus</p>
          <p className="font-display text-xl font-semibold text-[#F3F4F6] tracking-wide">
            {stepNames[activeStep] || stepNames[0]}
          </p>
        </div>
        <div className="text-right font-mono-num">
          <p className="text-xs text-[#9CA3AF]">Režim provjere</p>
          <p className="text-base font-semibold text-[#E59A1A]">{rpmReadout.toLocaleString('bs-BA')} o/min</p>
        </div>
      </div>

      <svg
        viewBox="0 0 420 205"
        className="w-full h-auto"
        role="img"
        aria-label="Animirani presjek rada četiri cilindra motora"
      >
        {/* Engine block outline */}
        <rect
          x="18"
          y="22"
          width="318"
          height="156"
          rx="4"
          fill="#0D0F12"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.5"
        />

        {/* Timing belt track linking pulley & crankshaft */}
        <path
          d="M 358 34 L 386 34 C 398 34 398 164 386 164 L 354 164 C 342 164 342 34 358 34 Z"
          fill="none"
          stroke="rgba(229,154,26,0.55)"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          className="animate-belt"
        />

        {/* Camshaft Pulley */}
        <g transform="translate(369 44)">
          <g className="animate-gear-ccw">
            <circle cx="0" cy="0" r="19" fill="#181C23" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="5" fill="#E59A1A" />
            <line x1="-15" y1="0" x2="15" y2="0" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
            <line x1="0" y1="-15" x2="0" y2="15" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          </g>
        </g>

        {/* Crankshaft Pulley */}
        <g transform="translate(369 148)">
          <g className="animate-gear-cw">
            <circle cx="0" cy="0" r="22" fill="#181C23" stroke="rgba(229,154,26,0.65)" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="6" fill="#F3F4F6" />
            <line x1="-16" y1="-8" x2="16" y2="8" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
            <line x1="-16" y1="8" x2="16" y2="-8" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
          </g>
        </g>

        {/* Crankshaft main axis */}
        <line x1="34" y1="150" x2="348" y2="150" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />

        {/* 4 Cylinders (firing order 1-3-4-2 paired cleanly) */}
        {[0, 1, 2, 3].map((idx) => {
          const cx = 64 + idx * 74;
          const isPhaseA = idx === 0 || idx === 3;
          const isHighlighted = idx === activeCyl;

          return (
            <g key={idx}>
              {/* Cylinder sleeve */}
              <rect
                x={cx - 24}
                y="38"
                width="48"
                height="96"
                rx="2"
                fill={isHighlighted ? 'rgba(229,154,26,0.08)' : 'rgba(255,255,255,0.025)'}
                stroke={isHighlighted ? 'rgba(229,154,26,0.65)' : 'rgba(255,255,255,0.16)'}
                strokeWidth="1.2"
              />

              {/* Spark plug */}
              <rect x={cx - 3} y="14" width="6" height="18" rx="1" fill="#6B7280" />
              <circle
                cx={cx}
                cy="38"
                r="8"
                fill="rgba(229,154,26,0.9)"
                className={isPhaseA ? 'animate-spark-a' : 'animate-spark-b'}
              />

              {/* Animated Piston + Rod */}
              <g className={isPhaseA ? 'animate-piston-a' : 'animate-piston-b'}>
                {/* Connecting rod */}
                <rect
                  x={cx - 4}
                  y="90"
                  width="8"
                  height="52"
                  rx="2"
                  fill="#2C333F"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1"
                />
                {/* Piston head */}
                <rect
                  x={cx - 20}
                  y="68"
                  width="40"
                  height="26"
                  rx="2"
                  fill={isHighlighted ? '#E59A1A' : '#3A4250'}
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1"
                />
                {/* Compression rings */}
                <line x1={cx - 20} y1="74" x2={cx + 20} y2="74" stroke="#0D0F12" strokeWidth="1.5" />
                <line x1={cx - 20} y1="79" x2={cx + 20} y2="79" stroke="#0D0F12" strokeWidth="1.5" />
                {/* Wrist pin */}
                <circle cx={cx} cy="87" r="3.5" fill="#0D0F12" stroke="#9CA3AF" strokeWidth="1" />
              </g>

              {/* Cylinder label */}
              <text
                x={cx}
                y="194"
                textAnchor="middle"
                fill={isHighlighted ? '#E59A1A' : '#9CA3AF'}
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                0{idx + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Analog tachometer / completion dial synced to progress percentage (0-100).
 */
export function TachometerGauge({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  // Needle swings from -120deg to +120deg
  const angle = -120 + (clamped / 100) * 240;

  return (
    <svg viewBox="0 0 160 115" className="w-36 h-auto shrink-0" aria-hidden="true">
      <path
        d="M 22 92 A 64 64 0 1 1 138 92"
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M 22 92 A 64 64 0 1 1 138 92"
        fill="none"
        stroke="#E59A1A"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray="242"
        strokeDashoffset={242 - (clamped / 100) * 242}
        className="transition-[stroke-dashoffset] duration-500 ease-out"
      />
      {/* Redline arc */}
      <path
        d="M 122 38 A 64 64 0 0 1 138 92"
        fill="none"
        stroke="rgba(220,38,38,0.65)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Needle */}
      <g
        transform={`translate(80 78) rotate(${angle.toFixed(1)})`}
        className="transition-transform duration-500"
        style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
      >
        <line x1="0" y1="6" x2="0" y2="-50" stroke="#F3F4F6" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="0" cy="0" r="6" fill="#E59A1A" stroke="#0D0F12" strokeWidth="2" />
      </g>
      <text
        x="80"
        y="107"
        textAnchor="middle"
        fill="#9CA3AF"
        fontSize="10"
        fontFamily="IBM Plex Mono, monospace"
      >
        FAZA {Math.round(clamped)}%
      </text>
    </svg>
  );
}

/**
 * Scroll-reveal container using IntersectionObserver with immediate fallback.
 */
export function RevealBlock({
  children,
  className = '',
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-item ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}

/**
 * Resilient image component fulfilling Zero-Broken-Image Policy.
 */
export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1A1E25] to-[#0D0F12] text-[#9CA3AF] p-6 text-center ${className}`}
      >
        <Wrench className="w-7 h-7 text-[#E59A1A] mb-2" />
        <span className="text-xs font-medium text-[#D1D5DB]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
