import { ArrowRight, Watch } from 'lucide-react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useRef, useState, type MouseEvent } from 'react';
import { HERO_KEY_SPECS, PRODUCT_INFO, WATCH_IMAGES } from '../data/watchData';

interface HeroSectionProps {
  onPreOrder: () => void;
  onExploreFeatures: () => void;
}

const STUDIO_LIGHT_MODES = [
  {
    id: 'cobalt',
    label: 'Cobalt Rim',
    auraClass:
      'from-[#2563EB]/35 via-[#1D4ED8]/20 to-[#0B1730]/10',
    ringGradient: 'from-[#60A5FA]/45 via-[#2563EB]/25 to-transparent',
    imageFilter: 'brightness(1.02) contrast(1.04)',
  },
  {
    id: 'silver',
    label: 'Titanium Edge',
    auraClass:
      'from-[#E2E8F0]/22 via-[#60A5FA]/18 to-[#0F1E3C]/10',
    ringGradient: 'from-[#F8FAFC]/40 via-[#93C5FD]/25 to-transparent',
    imageFilter: 'brightness(1.06) contrast(1.06) saturate(0.94)',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Key',
    auraClass:
      'from-[#1E3A8A]/28 via-[#0A152C]/25 to-transparent',
    ringGradient: 'from-[#3B82F6]/30 via-[#1E3A8A]/20 to-transparent',
    imageFilter: 'brightness(0.98) contrast(1.08)',
  },
] as const;

export function HeroSection({ onPreOrder, onExploreFeatures }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);
  const [lightModeId, setLightModeId] = useState<(typeof STUDIO_LIGHT_MODES)[number]['id']>('cobalt');
  const heroRef = useRef<HTMLElement | null>(null);

  const activeLight =
    STUDIO_LIGHT_MODES.find((m) => m.id === lightModeId) ?? STUDIO_LIGHT_MODES[0];

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const scrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const scrollTiltX = useTransform(scrollYProgress, [0, 1], [0, 7]);
  const scrollTranslateY = useTransform(scrollYProgress, [0, 1], [0, 24]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const pointerActive = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 150, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 150, damping: 22 });
  const smoothPointerActive = useSpring(pointerActive, { stiffness: 180, damping: 26 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-13, 13]);
  const pointerRotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const combinedRotateX = useTransform(
    [pointerRotateX, scrollTiltX],
    ([px, sx]: number[]) => px + sx
  );

  const specularX = useTransform(smoothX, [-0.5, 0.5], [-140, 140]);
  const specularY = useTransform(smoothY, [-0.5, 0.5], [-110, 110]);

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
    pointerActive.set(1);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    pointerActive.set(0);
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative overflow-hidden border-b border-white/[0.08] bg-gradient-to-br from-[#04060B] via-[#09152E] to-[#05080F] pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      {/* Overhead Apple-style studio cone light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#60A5FA]/14 via-[#1D4ED8]/10 to-transparent blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-24 h-[440px] w-[440px] rounded-full bg-gradient-to-tr from-[#0F295C]/30 via-[#1E40AF]/12 to-transparent blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Narrative Column with Apple-grade staggered easing */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wide text-[#9EB0C7]"
            >
              <span>{PRODUCT_INFO.company}</span>
              <span aria-hidden="true">·</span>
              <span>Model {PRODUCT_INFO.model}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 font-display font-semibold tracking-tight text-[#F8FAFC]"
              style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4.35rem)', lineHeight: 1.05 }}
            >
              Your Wrist.{' '}
              <span className="bg-gradient-to-r from-[#F8FAFC] via-[#93C5FD] to-[#60A5FA] bg-clip-text text-transparent">
                Your AI Boss.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[#B2C0D4] sm:text-lg"
            >
              A titanium AI smartwatch that calls out excuses in Bangla and English, turns long
              meetings into crisp bullet summaries, and protects your deep focus without constant
              charging.
            </motion.p>

            {/* Launch Pricing Readout */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-baseline gap-x-5 gap-y-2 border-y border-white/[0.08] py-4"
            >
              <div>
                <span className="block text-xs font-medium text-[#94A3B8]">
                  Early-Bird Launch Price
                </span>
                <div className="mt-0.5 flex items-baseline gap-3 font-mono tabular-nums">
                  <span className="text-2xl font-semibold text-[#F8FAFC] sm:text-3xl">
                    {PRODUCT_INFO.priceUsd}
                  </span>
                  <span className="text-sm text-[#64748B]">/</span>
                  <span className="bg-gradient-to-r from-[#93C5FD] to-[#A5B4FC] bg-clip-text text-xl font-semibold text-transparent sm:text-2xl">
                    {PRODUCT_INFO.priceBdt}
                  </span>
                </div>
              </div>
              <div className="h-8 w-px bg-white/10 hidden sm:block" aria-hidden="true" />
              <p className="text-xs text-[#9EB0C7]">
                First-batch allocation · Ships with Magnetic Fast Charger
              </p>
            </motion.div>

            {/* Dual CTA Row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={onPreOrder}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition-all duration-200 hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Pre-Order Now</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreFeatures}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-white/15 bg-gradient-to-b from-[#131F36] to-[#0A1120] px-6 py-3 text-sm font-medium text-[#E2E8F0] transition-colors duration-200 hover:border-[#60A5FA]/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Features
              </button>
            </motion.div>
          </div>

          {/* Right Scroll-Driven & Pointer-Reactive 3D Studio Hardware Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            style={{ y: scrollTranslateY }}
            className="relative lg:col-span-6"
          >
            {/* Dynamic Studio Rim Halo behind the 3D Stage */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr ${activeLight.auraClass} blur-3xl transition-all duration-500`}
            />

            <div
              onMouseMove={handlePointerMove}
              onMouseLeave={handlePointerLeave}
              className="relative mx-auto aspect-square w-full max-w-[540px]"
              style={{ perspective: 1300 }}
            >
              <motion.div
                style={{
                  rotateX: combinedRotateX,
                  rotateY,
                  scale: scrollScale,
                  transformStyle: 'preserve-3d',
                }}
                className="relative h-full w-full overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#122140] via-[#091224] to-[#05080F] p-3 shadow-2xl shadow-blue-950/50 sm:p-4"
              >
                {/* Dynamic Top-Edge Studio Rim Reflection */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${activeLight.ringGradient} transition-all duration-500`}
                />

                <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#04070D]">
                  {!imageError ? (
                    <img
                      src={WATCH_IMAGES.heroShowcase}
                      alt="NovaWatch AI NW-01 aerospace titanium smartwatch with 1.45-inch LTPO AMOLED display"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      style={{ filter: activeLight.imageFilter }}
                      className="h-full w-full object-cover object-center transition-[filter] duration-500"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#131D31] via-[#0D131F] to-[#0B0F17] p-8 text-center">
                      <Watch className="h-16 w-16 text-[#60A5FA]" />
                      <p className="mt-4 font-display text-xl font-semibold text-white">
                        NovaWatch AI — NW-01
                      </p>
                    </div>
                  )}

                  {/* GPU-Composited Moving Studio Specular Spotlight */}
                  <motion.div
                    aria-hidden="true"
                    style={{
                      x: specularX,
                      y: specularY,
                      opacity: smoothPointerActive,
                    }}
                    className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-white/14 via-[#93C5FD]/14 to-transparent blur-3xl"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05080F]/75 via-transparent to-transparent"
                  />

                  {/* Single Clean Corner Caption */}
                  <div className="absolute bottom-4 left-4 rounded-xl border border-white/15 bg-[#091224]/80 px-3.5 py-2 backdrop-blur-md">
                    <p className="font-mono text-xs font-medium text-[#E2E8F0] tabular-nums">
                      {PRODUCT_INFO.productName} · {PRODUCT_INFO.model}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Interactive Studio Lighting Selector */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] font-medium text-[#94A3B8]">Studio Lighting:</span>
              <div className="inline-flex rounded-lg border border-white/10 bg-[#081020] p-1">
                {STUDIO_LIGHT_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setLightModeId(mode.id)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      lightModeId === mode.id
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#1E40AF] text-white'
                        : 'text-[#9EB0C7] hover:text-white'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Hardware Proof Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4"
        >
          {HERO_KEY_SPECS.map((spec) => (
            <div
              key={spec.label}
              className="bg-gradient-to-b from-[#0E1930] to-[#080E1B] px-6 py-5"
            >
              <p className="text-xs font-medium text-[#94A3B8]">{spec.label}</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-[#F8FAFC] tabular-nums">
                {spec.value}
              </p>
              <p className="mt-0.5 text-xs text-[#9EB0C7]">{spec.detail}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
