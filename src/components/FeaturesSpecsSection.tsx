import {
  Activity,
  BatteryCharging,
  BrainCircuit,
  FileText,
  Layers,
  Mic,
  Shield,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import {
  MEETING_SUMMARIES,
  PRODUCT_INFO,
  TECHNICAL_SPECIFICATIONS,
  WATCH_IMAGES,
} from '../data/watchData';
import { Tilt3DCard } from './Tilt3DCard';

export function FeaturesSpecsSection({
  onAskAi,
}: {
  onAskAi?: () => void;
}) {
  const [selectedSummaryId, setSelectedSummaryId] = useState<'lecture' | 'standup'>('lecture');
  const [napGuardActive, setNapGuardActive] = useState(true);
  const [specFilter, setSpecFilter] = useState<
    'All' | 'Hardware' | 'Power & Durability' | 'AI & Software'
  >('All');
  const [macroError, setMacroError] = useState(false);
  const [chargingError, setChargingError] = useState(false);
  const [lifestyleError, setLifestyleError] = useState(false);

  const activeSummary =
    MEETING_SUMMARIES.find((item) => item.id === selectedSummaryId) ?? MEETING_SUMMARIES[0];

  const filteredSpecs =
    specFilter === 'All'
      ? TECHNICAL_SPECIFICATIONS
      : TECHNICAL_SPECIFICATIONS.filter((item) => item.group === specFilter);

  return (
    <section
      id="features"
      className="relative overflow-hidden border-b border-white/[0.08] bg-gradient-to-b from-[#060911] via-[#0B1730] to-[#05080F] py-20 lg:py-28"
    >
      {/* Top Apple-style luminous studio transition beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#60A5FA]/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[320px] w-[780px] -translate-x-1/2 bg-gradient-to-b from-[#2563EB]/14 via-[#1E3A8A]/10 to-transparent blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header with smooth reveal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-wide text-[#93C5FD]">
              01. Why NovaWatch AI &amp; Flagship Engineering
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
              Built to end excuses,{' '}
              <span className="bg-gradient-to-r from-[#F8FAFC] via-[#BAE6FD] to-[#93C5FD] bg-clip-text text-transparent">
                not just count steps.
              </span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#B2C0D4]">
              Ordinary smartwatches passively log your habits. NovaWatch AI ({PRODUCT_INFO.model})
              actively intervenes—combining bilingual voice accountability, instant audio summaries,
              and flagship titanium craftsmanship.
            </p>
          </div>

          {onAskAi && (
            <button
              type="button"
              onClick={onAskAi}
              className="inline-flex min-h-[42px] items-center justify-center self-start rounded-lg border border-white/15 bg-gradient-to-b from-[#111E38] to-[#091020] px-4 py-2 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#60A5FA]/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ask AI About NW-01 Specs
            </button>
          )}
        </motion.div>

        {/* Row 1: Two Balanced 6+6 3D-Tilt Software Intelligence Cards */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Tilt3DCard
              delay={0.04}
              className="flex flex-col rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F1A32]/95 via-[#0A1224]/95 to-[#060912]/98 transition-colors hover:border-[#60A5FA]/35"
            >
              <div className="relative h-60 w-full shrink-0 overflow-hidden sm:h-64">
                {!lifestyleError ? (
                  <img
                    src={WATCH_IMAGES.lifestyleWrist}
                    alt="NovaWatch AI worn on wrist during late-night study and laptop session"
                    referrerPolicy="no-referrer"
                    onError={() => setLifestyleError(true)}
                    className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#0D1830]">
                    <Mic className="h-12 w-12 text-[#60A5FA]" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0A1224] via-[#0A1224]/30 to-transparent"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8 pt-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#93C5FD]">
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>Excuse Detector &amp; AI Roast Engine</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#F8FAFC]">
                    Funny Bangla &amp; English AI voice alerts when you drift.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#B2C0D4]">
                    Detects repetitive doomscrolling wrist gestures, desk idling, and broken study
                    timers—firing sharp, humorous reality checks in natural Bangla and English right
                    from your wrist.
                  </p>
                </div>
              </div>
            </Tilt3DCard>
          </div>

          <div className="lg:col-span-6">
            <Tilt3DCard
              delay={0.1}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F1A32]/95 via-[#0A1224]/95 to-[#060912]/98 p-6 transition-colors hover:border-[#60A5FA]/35 sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#93C5FD]">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Smart Meeting &amp; Lecture Summarizer</span>
                  </div>

                  <div className="inline-flex rounded-lg border border-white/10 bg-[#060B16] p-1">
                    {MEETING_SUMMARIES.map((tab) => {
                      const active = tab.id === selectedSummaryId;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setSelectedSummaryId(tab.id)}
                          className={`rounded-md px-3 py-1 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-gradient-to-r from-[#2563EB] to-[#1E40AF] text-white'
                              : 'text-[#9EB0C7] hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <h3 className="mt-3 font-display text-2xl font-semibold text-[#F8FAFC]">
                  One tap turns 50 minutes of talk into 3 crisp bullets.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#B2C0D4]">
                  Capture university lectures, client briefings, or sprint standups directly from
                  your wrist and review structured takeaways without digging through voice memos.
                </p>
              </div>

              <div className="mt-6 rounded-xl border border-white/10 bg-gradient-to-b from-[#081020] to-[#050811] p-5">
                <p className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                  {activeSummary.duration}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#F8FAFC]">
                  {activeSummary.title}
                </p>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
                  {activeSummary.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-[#38BDF8] to-[#3B82F6]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Tilt3DCard>
          </div>
        </div>

        {/* Row 2: Three Symmetrical 3D-Tilt Hardware & Biometric Cards */}
        <div className="mt-6 grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          <Tilt3DCard
            delay={0.06}
            maxTilt={6}
            className="flex flex-col rounded-2xl border border-white/10 bg-gradient-to-b from-[#0E1930]/95 via-[#091122]/95 to-[#060912]/98 transition-colors hover:border-[#60A5FA]/35"
          >
            <div className="relative flex h-48 w-full flex-col justify-between overflow-hidden border-b border-white/[0.08] bg-gradient-to-br from-[#0B1730] via-[#070E1E] to-[#050811] p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#93C5FD]">
                  <Activity className="h-4 w-4" aria-hidden="true" />
                  <span>Wrist Bio-Focus Monitor</span>
                </div>
                <span className="font-mono text-xs text-[#E2E8F0] tabular-nums">
                  {napGuardActive ? '58 BPM Floor' : 'Standby'}
                </span>
              </div>

              <svg viewBox="0 0 280 54" className="my-1 h-12 w-full" aria-hidden="true">
                <defs>
                  <linearGradient id="focusWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1E40AF" stopOpacity="0.4" />
                    <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.5" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 32 L38 32 L50 22 L62 40 L74 14 L88 44 L102 28 L142 28 L156 18 L168 38 L182 10 L196 42 L210 29 L280 29"
                  fill="none"
                  stroke="url(#focusWaveGrad)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#9EB0C7]">
                  {napGuardActive ? 'Nap Guard Armed' : 'Guard Paused'}
                </span>
                <button
                  type="button"
                  onClick={() => setNapGuardActive((prev) => !prev)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    napGuardActive
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#1E40AF] text-white hover:brightness-110'
                      : 'border border-white/15 bg-[#101C36] text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  {napGuardActive ? 'Pause Guard' : 'Arm Guard'}
                </button>
              </div>
            </div>

            <div className="flex-1 p-6 sm:p-7">
              <div className="flex items-center gap-2 text-xs font-medium text-[#93C5FD]">
                <BrainCircuit className="h-4 w-4" aria-hidden="true" />
                <span>Bio-Focus &amp; Nap Blocker</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#F8FAFC]">
                Stops micro-naps before deadlines slip.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#B2C0D4]">
                Tracks sudden heart-rate dips and slumped wrist posture during study blocks, firing
                calibrated haptic pulses to restore focus.
              </p>
            </div>
          </Tilt3DCard>

          <Tilt3DCard
            delay={0.12}
            maxTilt={6}
            className="flex flex-col rounded-2xl border border-white/10 bg-gradient-to-b from-[#0E1930]/95 via-[#091122]/95 to-[#060912]/98 transition-colors hover:border-[#60A5FA]/35"
          >
            <div className="relative h-48 w-full shrink-0 overflow-hidden">
              {!macroError ? (
                <img
                  src={WATCH_IMAGES.titaniumMacro}
                  alt="Macro view of NW-01 aerospace-grade titanium bezel, knurled crown, and domed sapphire crystal glass"
                  referrerPolicy="no-referrer"
                  onError={() => setMacroError(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.04]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#0D1830]">
                  <Shield className="h-10 w-10 text-[#93C5FD]" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#091122] via-transparent to-transparent"
              />
            </div>

            <div className="flex-1 p-6 sm:p-7">
              <div className="flex items-center gap-2 text-xs font-medium text-[#93C5FD]">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Titanium &amp; Sapphire Architecture</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#F8FAFC]">
                Aerospace Titanium Case &amp; Sapphire Crystal Glass.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#B2C0D4]">
                CNC-machined brushed titanium chassis paired with a scratch-resistant domed sapphire
                lens and precision knurled crown.
              </p>
            </div>
          </Tilt3DCard>

          <Tilt3DCard
            delay={0.18}
            maxTilt={6}
            className="flex flex-col rounded-2xl border border-white/10 bg-gradient-to-b from-[#0E1930]/95 via-[#091122]/95 to-[#060912]/98 transition-colors hover:border-[#60A5FA]/35"
          >
            <div className="relative h-48 w-full shrink-0 overflow-hidden">
              {!chargingError ? (
                <img
                  src={WATCH_IMAGES.chargingDock}
                  alt="NovaWatch AI resting on brushed aluminum magnetic fast charging dock"
                  referrerPolicy="no-referrer"
                  onError={() => setChargingError(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.04]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#0D1830]">
                  <BatteryCharging className="h-10 w-10 text-[#60A5FA]" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#091122] via-transparent to-transparent"
              />
            </div>

            <div className="flex-1 p-6 sm:p-7">
              <div className="flex items-center gap-2 text-xs font-medium text-[#93C5FD]">
                <Zap className="h-4 w-4" aria-hidden="true" />
                <span>Endurance &amp; Power</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#F8FAFC]">
                Up to 12 Days Battery &amp; Magnetic Fast Charging.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#B2C0D4]">
                Snap onto the aluminum magnetic puck for 0–80% power in roughly 35 minutes—then go
                nearly two weeks without hunting for a cable.
              </p>
            </div>
          </Tilt3DCard>
        </div>

        {/* Technical Specification Sheet */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0D182F]/90 via-[#081020]/95 to-[#060912]/98"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                Technical Specifications — {PRODUCT_INFO.model}
              </h3>
              <p className="mt-0.5 text-xs text-[#9EB0C7]">
                Verified launch hardware architecture by {PRODUCT_INFO.company}
              </p>
            </div>

            <div className="flex flex-wrap gap-1 rounded-lg border border-white/10 bg-[#050914] p-1">
              {(['All', 'Hardware', 'Power & Durability', 'AI & Software'] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSpecFilter(tab)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      specFilter === tab
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#1E40AF] text-white'
                        : 'text-[#9EB0C7] hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>

          <dl className="divide-y divide-white/[0.08]">
            {filteredSpecs.map((row) => (
              <div
                key={row.category}
                className="grid grid-cols-1 gap-1 px-6 py-4 transition-colors hover:bg-white/[0.02] sm:grid-cols-12 sm:gap-6 sm:px-8"
              >
                <dt className="text-xs font-medium text-[#94A3B8] sm:col-span-4 sm:text-sm">
                  {row.category}
                </dt>
                <dd className="text-sm font-medium text-[#F1F5F9] tabular-nums sm:col-span-8">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
