import { ArrowRight, BatteryCharging, Cpu, ShieldCheck, Watch } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useState, type MouseEvent } from 'react';
import { HERO_KEY_SPECS, PRODUCT_INFO, WATCH_IMAGES } from '../data/watchData';

interface HeroSectionProps {
  onPreOrder: () => void;
  onExploreFeatures: () => void;
}

export function HeroSection({ onPreOrder, onExploreFeatures }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 20 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-white/10 bg-[#06070A] pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      {/* Subtle focused blue atmospheric radial gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-[560px] w-[560px] translate-x-1/4 -translate-y-1/4 rounded-full bg-[#2F7BFF]/12 blur-[130px]"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Narrative Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            {/* Unboxed Clean Metadata */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wide text-[#94A0B2]">
              <span>{PRODUCT_INFO.company}</span>
              <span aria-hidden="true">·</span>
              <span>Model {PRODUCT_INFO.model}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#D4DCE8]">
                {PRODUCT_INFO.priceCombined}
              </span>
            </div>

            <h1
              className="mt-5 font-display font-semibold tracking-tight text-[#F7F9FC]"
              style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4.35rem)', lineHeight: 1.05 }}
            >
              Your Wrist. Your AI Boss.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A3AEBE] sm:text-lg">
              NovaWatch AI (NW-01) pairs aerospace-grade titanium with a sharp, witty AI companion
              that calls out your excuses in Bangla and English, summarizes lectures and meetings in
              seconds, and guards your deep focus for up to 12 days on a single charge.
            </p>

            {/* Launch Pricing Readout */}
            <div className="mt-8 flex flex-wrap items-baseline gap-x-5 gap-y-2 border-y border-white/10 py-4">
              <div>
                <span className="block text-xs font-medium text-[#8B96A8]">Early-Bird Launch Price</span>
                <div className="mt-0.5 flex items-baseline gap-3 font-mono tabular-nums">
                  <span className="text-2xl font-semibold text-white sm:text-3xl">
                    {PRODUCT_INFO.priceUsd}
                  </span>
                  <span className="text-sm text-[#7D8798]">/</span>
                  <span className="text-xl font-medium text-[#9CC2FF] sm:text-2xl">
                    {PRODUCT_INFO.priceBdt}
                  </span>
                </div>
              </div>
              <div className="h-8 w-px bg-white/10 hidden sm:block" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-[#94A0B2]">
                <span className="block text-[#E2E8F0] font-medium">Priority Batch Allocation</span>
                <span>Titanium Case · Magnetic Fast Charger Included</span>
              </div>
            </div>

            {/* Dual CTA Row */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onPreOrder}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#2F7BFF] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1E66E5] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Pre-Order Now</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreFeatures}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-white/15 bg-[#0E1117] px-6 py-3 text-sm font-medium text-[#E2E8F0] transition-colors duration-150 hover:border-white/30 hover:bg-[#141923] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Features
              </button>
            </div>
          </motion.div>

          {/* Right 3D Product Showcase Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            onMouseMove={handlePointerMove}
            onMouseLeave={handlePointerLeave}
            className="relative lg:col-span-6"
          >
            <div
              className="relative mx-auto aspect-square w-full max-w-[540px] rounded-2xl border border-white/10 bg-[#0A0C10] p-3 sm:p-4"
              style={{ perspective: 1100 }}
            >
              <motion.div
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className="relative h-full w-full overflow-hidden rounded-xl bg-[#06070A]"
              >
                {!imageError ? (
                  <img
                    src={WATCH_IMAGES.heroShowcase}
                    alt="NovaWatch AI NW-01 aerospace titanium smartwatch with 1.45-inch LTPO AMOLED display"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#090B10] to-[#06070A] p-8 text-center">
                    <Watch className="h-16 w-16 text-[#2F7BFF]" />
                    <p className="mt-4 font-display text-xl font-semibold text-white">
                      NovaWatch AI — NW-01
                    </p>
                    <p className="mt-1 text-sm text-[#94A0B2]">
                      Aerospace Titanium · Sapphire Crystal · 1.45&quot; AMOLED
                    </p>
                  </div>
                )}

                {/* Measured gradient scrim for edge legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070A]/80 via-transparent to-transparent"
                />

                {/* Floating Glassmorphic UI Element 1 */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.4 }}
                  className="absolute top-4 left-4 max-w-[215px] rounded-xl border border-white/15 bg-[#0A0D14]/75 px-3.5 py-2.5 backdrop-blur-md"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-[#9CC2FF]">
                    <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>AI Roast Engine</span>
                  </div>
                  <p className="mt-1 text-xs leading-snug text-[#E2E8F0]">
                    Bilingual Bangla &amp; English voice accountability.
                  </p>
                </motion.div>

                {/* Floating Glassmorphic UI Element 2 */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.4 }}
                  className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#0A0D14]/80 px-4 py-3 backdrop-blur-md"
                >
                  <div className="flex items-center gap-2.5">
                    <BatteryCharging className="h-4 w-4 text-[#2F7BFF] shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold text-white">Up to 12 Days Battery</p>
                      <p className="text-[11px] text-[#94A0B2]">Magnetic Fast Charging</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#D4DCE8]">
                    <ShieldCheck className="h-4 w-4 text-[#94A0B2]" aria-hidden="true" />
                    <span>Sapphire · IP68</span>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Hardware Proof Strip */}
        <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_KEY_SPECS.map((spec) => (
            <div key={spec.label} className="bg-[#0B0E14] px-6 py-5">
              <p className="text-xs font-medium text-[#8B96A8]">{spec.label}</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-white tabular-nums">
                {spec.value}
              </p>
              <p className="mt-0.5 text-xs text-[#94A0B2]">{spec.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
