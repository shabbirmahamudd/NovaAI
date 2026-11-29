import {
  BellOff,
  Flame,
  Play,
  RotateCw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { WATCH_MODES, type WatchModeConfig } from '../data/watchData';

interface RoastSimulatorSectionProps {
  onSelectModeForRegistration: (modeName: string) => void;
}

export function RoastSimulatorSection({
  onSelectModeForRegistration,
}: RoastSimulatorSectionProps) {
  const [activeModeId, setActiveModeId] = useState<WatchModeConfig['id']>('study');
  const [roastIndex, setRoastIndex] = useState(0);
  const [displayLanguage, setDisplayLanguage] = useState<'both' | 'bn' | 'en'>('both');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [watchView, setWatchView] = useState<'roast' | 'focus' | 'snooze'>('roast');
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  const speakTimeoutRef = useRef<number | null>(null);

  const watchTiltX = useMotionValue(0);
  const watchTiltY = useMotionValue(0);
  const smoothWatchX = useSpring(watchTiltX, { stiffness: 160, damping: 24 });
  const smoothWatchY = useSpring(watchTiltY, { stiffness: 160, damping: 24 });
  const watchRotateY = useTransform(smoothWatchX, [-0.5, 0.5], [-10, 10]);
  const watchRotateX = useTransform(smoothWatchY, [-0.5, 0.5], [10, -10]);

  const handleWatchPointerMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    watchTiltX.set((e.clientX - rect.left) / rect.width - 0.5);
    watchTiltY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleWatchPointerLeave = () => {
    watchTiltX.set(0);
    watchTiltY.set(0);
  };

  const activeMode =
    WATCH_MODES.find((mode) => mode.id === activeModeId) ?? WATCH_MODES[0];
  const activeRoast = activeMode.roasts[roastIndex % activeMode.roasts.length];

  useEffect(() => {
    const clockInterval = window.setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    }, 30000);
    return () => window.clearInterval(clockInterval);
  }, []);

  useEffect(() => {
    if (watchView !== 'focus') return;
    const timer = window.setInterval(() => {
      setFocusSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [watchView]);

  useEffect(() => {
    return () => {
      if (speakTimeoutRef.current) {
        window.clearTimeout(speakTimeoutRef.current);
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const triggerVoiceEffect = (textToSpeak: string) => {
    if (speakTimeoutRef.current) {
      window.clearTimeout(speakTimeoutRef.current);
    }
    setIsSpeaking(true);
    setShakeTrigger((prev) => prev + 1);

    if (
      soundEnabled &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.rate = 1.02;
        utterance.pitch = 0.96;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback silently to visual animation
      }
    }

    speakTimeoutRef.current = window.setTimeout(() => {
      setIsSpeaking(false);
    }, 2800);
  };

  const handleModeSwitch = (modeId: WatchModeConfig['id']) => {
    const nextMode = WATCH_MODES.find((m) => m.id === modeId) ?? WATCH_MODES[0];
    setActiveModeId(modeId);
    setRoastIndex(0);
    setWatchView('roast');
    triggerVoiceEffect(nextMode.roasts[0].english);
  };

  const handleNextRoast = () => {
    const nextIdx = (roastIndex + 1) % activeMode.roasts.length;
    setRoastIndex(nextIdx);
    setWatchView('roast');
    triggerVoiceEffect(activeMode.roasts[nextIdx].english);
  };

  const handleStartFocus = () => {
    setFocusSeconds(25 * 60);
    setWatchView('focus');
    setIsSpeaking(false);
  };

  const handleSnoozePushback = () => {
    setWatchView('snooze');
    triggerVoiceEffect('Snooze rejected. Get back to work.');
  };

  const formattedFocusTime = `${String(Math.floor(focusSeconds / 60)).padStart(
    2,
    '0'
  )}:${String(focusSeconds % 60).padStart(2, '0')}`;

  return (
    <section
      id="simulator"
      className="relative overflow-hidden border-b border-white/[0.08] bg-gradient-to-br from-[#05080F] via-[#0B1833] to-[#060912] py-20 lg:py-28"
    >
      {/* Mixed black & navy blue radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 h-[520px] w-[520px] -translate-y-1/2 rounded-full bg-gradient-to-tr from-[#1E3A8A]/25 via-[#1D4ED8]/14 to-transparent blur-[150px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#93C5FD]">
              02. Interactive AI Watch Roast Simulator
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
              Test the NW-01 personality{' '}
              <span className="bg-gradient-to-r from-[#E0F2FE] to-[#93C5FD] bg-clip-text text-transparent">
                on your wrist right now.
              </span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#B2C0D4]">
              Switch between Study Mode, Office Meeting Mode, and Desi Mom Mode to preview live
              bilingual Bangla and English alerts directly on the 1.45-inch AMOLED display.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start">
            <div className="inline-flex rounded-lg border border-white/10 bg-[#0D131F] p-1">
              {(
                [
                  { id: 'both', label: 'Bilingual' },
                  { id: 'bn', label: 'বাংলা' },
                  { id: 'en', label: 'English' },
                ] as const
              ).map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setDisplayLanguage(lang.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    displayLanguage === lang.id
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white'
                      : 'text-[#9EB0C7] hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/10 bg-[#121928] px-4 py-2 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                  <span>Voice Preview: On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                  <span>Voice Preview: Muted</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mode Selector Bar */}
        <div
          role="tablist"
          aria-label="NovaWatch AI Simulator Modes"
          className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {WATCH_MODES.map((mode) => {
            const isSelected = mode.id === activeModeId;
            return (
              <button
                key={mode.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => handleModeSwitch(mode.id)}
                className={`flex flex-col items-start rounded-xl border px-5 py-4 text-left transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-[#60A5FA]/70 bg-gradient-to-br from-[#13254A] via-[#0E1B36] to-[#091224] shadow-lg shadow-blue-950/35'
                    : 'border-white/10 bg-gradient-to-b from-[#0D172C]/90 to-[#080E1B]/95 hover:border-white/25'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-display text-base font-semibold text-[#F8FAFC]">
                    {mode.name}
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isSelected ? 'text-[#93C5FD]' : 'text-[#8494AA]'
                    }`}
                  >
                    {mode.roasts.length} alerts
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#9EB0C7]">{mode.tagline}</p>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Hardware Stage + Controls */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-70px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 grid grid-cols-1 items-center gap-10 rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F1B33]/95 via-[#0A1224]/95 to-[#060912]/98 p-6 shadow-2xl shadow-blue-950/25 sm:p-10 lg:grid-cols-12"
        >
          {/* Realistic Interactive 3D Smartwatch Unit (Left 6 Cols) */}
          <div
            onMouseMove={handleWatchPointerMove}
            onMouseLeave={handleWatchPointerLeave}
            style={{ perspective: 1100 }}
            className="relative flex flex-col items-center justify-center lg:col-span-6"
          >
            {/* Dynamic Studio Rim Aura behind the Watch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-[#2563EB]/22 via-[#60A5FA]/14 to-transparent blur-3xl transition-opacity duration-500"
            />

            <motion.div
              style={{
                rotateX: watchRotateX,
                rotateY: watchRotateY,
                transformStyle: 'preserve-3d',
              }}
              className="relative flex flex-col items-center"
            >
              {/* Top Strap Band */}
              <div
                aria-hidden="true"
                className="h-10 w-36 rounded-t-2xl border-x border-t border-white/10 bg-gradient-to-b from-[#1D2534] to-[#111722]"
              />

              {/* Watch Chassis + Hardware Buttons */}
              <motion.div
                key={shakeTrigger}
                animate={
                  shakeTrigger > 0
                    ? { x: [0, -3, 3, -2, 2, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.32 }}
                className="relative flex items-center justify-center"
              >
              {/* Aerospace Titanium Bezel Body */}
              <div className="relative flex h-[326px] w-[326px] sm:h-[360px] sm:w-[360px] items-center justify-center rounded-[52px] border border-white/20 bg-gradient-to-br from-[#343E4F] via-[#1C2330] to-[#101520] p-3.5 shadow-2xl shadow-black/60">
                {/* Inner Sapphire Bezel Ring */}
                <div className="relative flex h-full w-full items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-[#0A0E16] to-[#05080D] p-2">
                  {/* Live 1.45" LTPO AMOLED Screen */}
                  <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-full border border-white/10 bg-gradient-to-b from-[#080D18] via-[#050810] to-[#070B14] px-6 py-5 text-center">
                    {/* Subtle Glass Reflection */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1/2 -left-1/4 h-full w-[150%] rotate-12 bg-gradient-to-b from-white/[0.07] to-transparent"
                    />

                    {/* Watch OLED Top Status */}
                    <div className="relative z-10 flex flex-col items-center">
                      <span className="font-mono text-[11px] font-medium tracking-wide text-[#9EB0C7] tabular-nums">
                        {currentTime} · NW-01
                      </span>
                      <span className="mt-0.5 text-[11px] font-semibold bg-gradient-to-r from-[#7DD3FC] to-[#818CF8] bg-clip-text text-transparent">
                        {activeMode.name}
                      </span>
                    </div>

                    {/* Watch OLED Dynamic Center */}
                    <div className="relative z-10 my-auto flex w-full flex-col items-center justify-center px-1">
                      <AnimatePresence mode="wait">
                        {watchView === 'roast' && (
                          <motion.div
                            key={`${activeMode.id}-${activeRoast.id}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18 }}
                            className="flex flex-col items-center"
                          >
                            {/* Voice Equalizer Bars */}
                            <div
                              aria-hidden="true"
                              className="mb-2.5 flex h-4 items-end gap-1"
                            >
                              {[0.45, 0.95, 0.65, 1, 0.55].map((heightRatio, idx) => (
                                <motion.span
                                  key={idx}
                                  animate={
                                    isSpeaking
                                      ? {
                                          scaleY: [0.3, heightRatio, 0.4, 0.9, 0.3],
                                        }
                                      : { scaleY: 0.35 }
                                  }
                                  transition={{
                                    duration: 0.7,
                                    repeat: isSpeaking ? Infinity : 0,
                                    delay: idx * 0.08,
                                  }}
                                  className="h-4 w-1 origin-bottom rounded-full bg-gradient-to-t from-[#2563EB] to-[#38BDF8]"
                                />
                              ))}
                            </div>

                            {(displayLanguage === 'both' || displayLanguage === 'bn') && (
                              <p className="text-sm sm:text-[15px] font-semibold leading-snug text-[#F8FAFC]">
                                &ldquo;{activeRoast.bangla}&rdquo;
                              </p>
                            )}
                            {(displayLanguage === 'both' || displayLanguage === 'en') && (
                              <p
                                className={
                                  displayLanguage === 'en'
                                    ? 'text-sm sm:text-[15px] font-semibold leading-snug text-[#F8FAFC]'
                                    : 'mt-2 line-clamp-2 text-[11px] leading-snug text-[#A3B3C8]'
                                }
                              >
                                {activeRoast.english}
                              </p>
                            )}
                          </motion.div>
                        )}

                        {watchView === 'focus' && (
                          <motion.div
                            key="focus-mode"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.18 }}
                            className="flex flex-col items-center"
                          >
                            <span className="text-[11px] font-medium text-[#93C5FD]">
                              Deep Focus Sprint
                            </span>
                            <p className="mt-1 font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">
                              {formattedFocusTime}
                            </p>
                            <p className="mt-1 text-[11px] text-[#9EB0C7]">
                              Nap Blocker &amp; Roast Guard Active
                            </p>
                          </motion.div>
                        )}

                        {watchView === 'snooze' && (
                          <motion.div
                            key="snooze-mode"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18 }}
                            className="flex flex-col items-center"
                          >
                            <span className="text-[11px] font-semibold text-[#FBBF24]">
                              Snooze Denied
                            </span>
                            <p className="mt-1.5 text-sm font-semibold leading-snug text-[#F8FAFC]">
                              &ldquo;৫ মিনিট snooze মানেই আরও ১ ঘণ্টা নষ্ট! এখনই শুরু করো।&rdquo;
                            </p>
                            <p className="mt-1.5 text-[11px] text-[#9EB0C7]">
                              5 more minutes means another lost hour. Start now.
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Watch OLED Bottom Quick Controls */}
                    <div className="relative z-10 flex items-center justify-center gap-2">
                      {watchView === 'focus' ? (
                        <button
                          type="button"
                          onClick={() => setWatchView('roast')}
                          className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-white/15 cursor-pointer"
                        >
                          Back to AI
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={handleStartFocus}
                            className="rounded-lg bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-3 py-1.5 text-[11px] font-semibold text-white transition-all hover:brightness-110 cursor-pointer"
                          >
                            Focus 25m
                          </button>
                          <button
                            type="button"
                            onClick={handleSnoozePushback}
                            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                          >
                            Snooze
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Knurled Digital Crown */}
              <button
                type="button"
                onClick={handleNextRoast}
                title="Press Crown: Next AI Roast"
                aria-label="Press digital crown to cycle next AI roast"
                className="absolute top-24 -right-3 flex h-14 w-3.5 items-center justify-center rounded-r-md border border-white/25 bg-gradient-to-b from-[#64748B] via-[#334155] to-[#1E293B] transition-transform hover:translate-x-0.5 active:scale-95 cursor-pointer"
              />

              {/* Interactive Side Action Button */}
              <button
                type="button"
                onClick={handleStartFocus}
                title="Press Action Button: Start 25m Focus Sprint"
                aria-label="Press side action button to start 25 minute focus timer"
                className="absolute bottom-24 -right-2.5 h-11 w-2.5 rounded-r-md border border-[#60A5FA]/50 bg-gradient-to-b from-[#2563EB] to-[#4F46E5] transition-all hover:brightness-125 cursor-pointer"
              />
            </motion.div>

              {/* Bottom Strap Band */}
              <div
                aria-hidden="true"
                className="h-10 w-36 rounded-b-2xl border-x border-b border-white/10 bg-gradient-to-t from-[#1D2534] to-[#111722]"
              />
            </motion.div>

            <p className="mt-3 text-center text-xs text-[#94A3B8]">
              Tip: Move across the watch for 3D tilt, press the crown to cycle roasts, or use OLED buttons.
            </p>
          </div>

          {/* Control Panel & Context Breakdown (Right 6 Cols) */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9EB0C7]">
                <span className="font-medium text-[#93C5FD]">{activeMode.name} Active</span>
                <span className="font-mono tabular-nums">
                  Alert {(roastIndex % activeMode.roasts.length) + 1} of {activeMode.roasts.length}
                </span>
              </div>

              <h3 className="mt-2 font-display text-2xl font-semibold text-[#F8FAFC]">
                Live Trigger Telemetry &amp; Controls
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B2C0D4]">
                {activeMode.detectionRule}.
              </p>

              {/* Biometric & Detection Context Grid */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#0B101B]/90 p-3.5">
                  <p className="text-[11px] font-medium text-[#94A3B8]">Voice Tone</p>
                  <p className="mt-1 text-sm font-semibold text-[#F8FAFC]">
                    {activeRoast.voiceTone}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0B101B]/90 p-3.5">
                  <p className="text-[11px] font-medium text-[#94A3B8]">Trigger Sensor</p>
                  <p className="mt-1 text-sm font-semibold text-[#F8FAFC] tabular-nums">
                    {activeRoast.triggerContext}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0B101B]/90 p-3.5">
                  <p className="text-[11px] font-medium text-[#94A3B8]">Bio Reading</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#93C5FD] tabular-nums">
                    {activeRoast.heartRateBpm} BPM · {activeRoast.idleMinutes}m idle
                  </p>
                </div>
              </div>
            </div>

            {/* Simulator Interactive Action Buttons */}
            <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-6">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => triggerVoiceEffect(activeRoast.english)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-950/40 transition-all hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Play Voice Alert</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextRoast}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-gradient-to-b from-[#172033] to-[#111827] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#60A5FA]/40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                  <span>Next Roast</span>
                </button>

                <button
                  type="button"
                  onClick={handleStartFocus}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0D131F] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  <span>Start 25m Focus</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSnoozePushback}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9EB0C7] transition-colors hover:text-white cursor-pointer"
                >
                  <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Test &ldquo;Snooze 5m&rdquo; pushback</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectModeForRegistration(activeMode.name)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93C5FD] transition-colors hover:text-white cursor-pointer"
                >
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reserve NW-01 with {activeMode.name}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
