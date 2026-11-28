import {
  BatteryCharging,
  BrainCircuit,
  Droplets,
  FileText,
  Layers,
  Mic,
  Monitor,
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

export function FeaturesSpecsSection() {
  const [selectedSummaryId, setSelectedSummaryId] = useState<'lecture' | 'standup'>('lecture');
  const [napGuardActive, setNapGuardActive] = useState(true);
  const [macroError, setMacroError] = useState(false);
  const [chargingError, setChargingError] = useState(false);
  const [lifestyleError, setLifestyleError] = useState(false);

  const activeSummary =
    MEETING_SUMMARIES.find((item) => item.id === selectedSummaryId) ?? MEETING_SUMMARIES[0];

  return (
    <section id="features" className="border-b border-white/10 bg-[#080A0F] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-wide text-[#9CC2FF]">
            01. Why NovaWatch AI &amp; Flagship Engineering
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Built to end excuses, not just count steps.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#A3AEBE]">
            Ordinary smartwatches passively log your habits. NovaWatch AI ({PRODUCT_INFO.model})
            actively intervenes—combining bilingual voice accountability, instant audio summaries,
            and flagship titanium craftsmanship.
          </p>
        </div>

        {/* Asymmetric Bento Grid — Software Intelligence + Flagship Hardware */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Feature 1: Excuse Detector & AI Roast Engine (7 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.4 }}
            className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0D1017] lg:col-span-7"
          >
            <div className="relative h-64 w-full overflow-hidden sm:h-72">
              {!lifestyleError ? (
                <img
                  src={WATCH_IMAGES.lifestyleWrist}
                  alt="NovaWatch AI worn on wrist during late-night study and laptop session"
                  referrerPolicy="no-referrer"
                  onError={() => setLifestyleError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#111723]">
                  <Mic className="h-12 w-12 text-[#2F7BFF]" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0D1017] via-[#0D1017]/35 to-transparent"
              />
            </div>

            <div className="p-6 sm:p-8 pt-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#9CC2FF]">
                <Mic className="h-4 w-4" aria-hidden="true" />
                <span>Excuse Detector &amp; AI Roast Engine</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                Funny Bangla &amp; English AI voice alerts when you drift.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A3AEBE]">
                Detects repetitive doomscrolling wrist gestures, desk idling, and broken study
                timers—firing sharp, humorous reality checks in natural Bangla and English right
                from your wrist.
              </p>
              <div className="mt-5 rounded-xl border border-white/10 bg-[#080A0F] px-4 py-3">
                <p className="text-xs font-medium text-[#8B96A8]">Sample Wrist Alert</p>
                <p className="mt-1 text-sm font-medium text-white">
                  &ldquo;৩ ঘণ্টা ধরে বই খুলে বসে আছো, পড়েছো শুধু সূচিপত্র!&rdquo;
                </p>
              </div>
            </div>
          </motion.article>

          {/* Feature 2: Smart Meeting & Lecture Summarizer (5 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D1017] p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#9CC2FF]">
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Smart Meeting &amp; Lecture Summarizer</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                One tap turns 50 minutes of talk into 3 crisp bullets.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A3AEBE]">
                Capture university lectures, client briefings, or sprint standups directly from your
                wrist and review structured action points without digging through voice memos.
              </p>

              {/* Interactive Summary Toggle */}
              <div className="mt-5 inline-flex rounded-lg border border-white/10 bg-[#080A0F] p-1">
                {MEETING_SUMMARIES.map((tab) => {
                  const active = tab.id === selectedSummaryId;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedSummaryId(tab.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#2F7BFF] text-white'
                          : 'text-[#94A0B2] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#080A0F] p-4">
              <p className="font-mono text-[11px] text-[#8B96A8] tabular-nums">
                {activeSummary.duration}
              </p>
              <p className="mt-1 text-sm font-semibold text-white">{activeSummary.title}</p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#CBD2DF]">
                {activeSummary.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2F7BFF]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.article>

          {/* Feature 3: Bio-Focus & Nap Blocker (4 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D1017] p-6 sm:p-8 lg:col-span-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#9CC2FF]">
                <BrainCircuit className="h-4 w-4" aria-hidden="true" />
                <span>Bio-Focus &amp; Nap Blocker</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">
                Stops micro-naps before deadlines slip.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A3AEBE]">
                Tracks sudden heart-rate dips and slumped wrist posture during study blocks, firing
                calibrated haptic pulses and crisp wake alerts to restore concentration.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#080A0F] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#8B96A8]">Nap Blocker Guard</p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    {napGuardActive ? 'Armed · 58 BPM threshold' : 'Paused for rest'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNapGuardActive((prev) => !prev)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    napGuardActive
                      ? 'bg-[#2F7BFF] text-white hover:bg-[#1E66E5]'
                      : 'border border-white/15 bg-[#121722] text-[#CBD2DF] hover:text-white'
                  }`}
                >
                  {napGuardActive ? 'Disable Guard' : 'Enable Guard'}
                </button>
              </div>
            </div>
          </motion.article>

          {/* Feature 4 & 5: Aerospace-grade Titanium Case + Sapphire Crystal Glass (4 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0D1017] lg:col-span-4"
          >
            <div className="relative h-48 w-full overflow-hidden">
              {!macroError ? (
                <img
                  src={WATCH_IMAGES.titaniumMacro}
                  alt="Macro view of NW-01 aerospace-grade titanium bezel, knurled crown, and domed sapphire crystal glass"
                  referrerPolicy="no-referrer"
                  onError={() => setMacroError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#111723]">
                  <Shield className="h-10 w-10 text-[#9CC2FF]" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0D1017] via-transparent to-transparent"
              />
            </div>

            <div className="p-6 sm:p-8 pt-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#9CC2FF]">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Titanium &amp; Sapphire Architecture</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">
                Aerospace-grade Titanium Case &amp; Sapphire Crystal Glass.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A3AEBE]">
                CNC-machined brushed titanium chassis paired with a scratch-resistant domed sapphire
                lens and precision knurled crown.
              </p>
            </div>
          </motion.article>

          {/* Feature 8 & 9: Magnetic Fast Charging & Up to 12 Days Battery (4 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.4, delay: 0.12 }}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0D1017] lg:col-span-4"
          >
            <div className="relative h-48 w-full overflow-hidden">
              {!chargingError ? (
                <img
                  src={WATCH_IMAGES.chargingDock}
                  alt="NovaWatch AI resting on brushed aluminum magnetic fast charging dock"
                  referrerPolicy="no-referrer"
                  onError={() => setChargingError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#111723]">
                  <BatteryCharging className="h-10 w-10 text-[#2F7BFF]" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0D1017] via-transparent to-transparent"
              />
            </div>

            <div className="p-6 sm:p-8 pt-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#9CC2FF]">
                <Zap className="h-4 w-4" aria-hidden="true" />
                <span>Endurance &amp; Power</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">
                Up to 12 Days Battery &amp; Magnetic Fast Charging.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#A3AEBE]">
                Snap onto the aluminum magnetic puck for 0–80% power in roughly 35 minutes—then go
                nearly two weeks without hunting for a cable.
              </p>
            </div>
          </motion.article>
        </div>

        {/* Display + Water Resistance Architectural Duo */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#0D1017] p-6 sm:p-7">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#121824] text-[#2F7BFF]">
              <Monitor className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                1.45-inch LTPO AMOLED Display
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A3AEBE]">
                Deep obsidian blacks with adaptive 1Hz–60Hz refresh rate so both always-on time and
                Bangla roast typography stay razor-sharp under harsh outdoor sunlight.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#0D1017] p-6 sm:p-7">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#121824] text-[#2F7BFF]">
              <Droplets className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                IP68 Water Resistance
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A3AEBE]">
                Sealed against dust, heavy monsoon rain, gym sweat, and accidental water immersion so
                your daily momentum never pauses for weather.
              </p>
            </div>
          </div>
        </div>

        {/* Full Tabular Technical Specification Sheet */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-[#0B0E14]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-5 sm:px-8">
            <div>
              <h3 className="font-display text-xl font-semibold text-white">
                Technical Specifications — {PRODUCT_INFO.model}
              </h3>
              <p className="mt-0.5 text-xs text-[#94A0B2]">
                Verified launch hardware architecture by {PRODUCT_INFO.company}
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-[#9CC2FF] tabular-nums">
              {PRODUCT_INFO.priceCombined}
            </span>
          </div>

          <dl className="divide-y divide-white/10">
            {TECHNICAL_SPECIFICATIONS.map((row) => (
              <div
                key={row.category}
                className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-12 sm:gap-6 sm:px-8"
              >
                <dt className="text-xs font-medium text-[#8B96A8] sm:col-span-4 sm:text-sm">
                  {row.category}
                </dt>
                <dd className="text-sm font-medium text-[#F4F6FA] tabular-nums sm:col-span-8">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
