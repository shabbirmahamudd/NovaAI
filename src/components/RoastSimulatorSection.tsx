import {
  BellOff,
  Flame,
  Play,
  RotateCw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { WATCH_MODES, type WatchModeConfig } from '../data/watchData';

interface RoastSimulatorSectionProps {
  onSelectModeForRegistration: (modeName: string) => void;
}

export function RoastSimulatorSection({
  onSelectModeForRegistration,
}: RoastSimulatorSectionProps) {
  const [activeModeId, setActiveModeId] = useState<WatchModeConfig['id']>('study');
  const [roastIndex, setRoastIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [watchView, setWatchView] = useState<'roast' | 'focus' | 'snooze'>('roast');
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  const speakTimeoutRef = useRef<number | null>(null);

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
      className="border-b border-white/10 bg-[#06070A] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#9CC2FF]">
              02. Interactive AI Watch Roast Simulator
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Test the NW-01 personality on your wrist right now.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#A3AEBE]">
              Switch between Study Mode, Office Meeting Mode, and Desi Mom Mode to preview live
              bilingual Bangla and English alerts directly on the 1.45-inch AMOLED display.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-lg border border-white/10 bg-[#0E1117] px-4 py-2 text-xs font-medium text-[#CBD2DF] transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-[#2F7BFF]" aria-hidden="true" />
                <span>Browser Voice Preview: On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-[#8B96A8]" aria-hidden="true" />
                <span>Browser Voice Preview: Muted</span>
              </>
            )}
          </button>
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
                    ? 'border-[#2F7BFF] bg-[#101828]'
                    : 'border-white/10 bg-[#0B0E14] hover:border-white/25 hover:bg-[#10141D]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-display text-base font-semibold text-white">
                    {mode.name}
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isSelected ? 'text-[#9CC2FF]' : 'text-[#7D8798]'
                    }`}
                  >
                    {mode.roasts.length} alerts
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#94A0B2]">{mode.tagline}</p>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Hardware Stage + Controls */}
        <div className="mt-8 grid grid-cols-1 items-center gap-10 rounded-2xl border border-white/10 bg-[#0A0D13] p-6 sm:p-10 lg:grid-cols-12">
          {/* Realistic Interactive Smartwatch Unit (Left 6 Cols) */}
          <div className="flex flex-col items-center justify-center lg:col-span-6">
            {/* Top Strap Band */}
            <div
              aria-hidden="true"
              className="h-10 w-36 rounded-t-2xl border-x border-t border-white/10 bg-gradient-to-b from-[#171B23] to-[#0E1117]"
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
              <div className="relative flex h-[326px] w-[326px] sm:h-[360px] sm:w-[360px] items-center justify-center rounded-[52px] border border-white/20 bg-gradient-to-br from-[#2B313C] via-[#171B22] to-[#0E1117] p-3.5 shadow-2xl">
                {/* Inner Sapphire Bezel Ring */}
                <div className="relative flex h-full w-full items-center justify-center rounded-full border border-white/15 bg-[#050608] p-2">
                  {/* Live 1.45" LTPO AMOLED Screen */}
                  <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-full border border-white/10 bg-[#030406] px-6 py-5 text-center">
                    {/* Subtle Glass Reflection */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1/2 -left-1/4 h-full w-[150%] rotate-12 bg-gradient-to-b from-white/[0.06] to-transparent"
                    />

                    {/* Watch OLED Top Status */}
                    <div className="relative z-10 flex flex-col items-center">
                      <span className="font-mono text-[11px] font-medium tracking-wide text-[#94A0B2] tabular-nums">
                        {currentTime} · NW-01
                      </span>
                      <span className="mt-0.5 text-[11px] font-semibold text-[#60A5FA]">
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
                                  className="h-4 w-1 origin-bottom rounded-full bg-[#2F7BFF]"
                                />
                              ))}
                            </div>

                            <p className="text-sm sm:text-[15px] font-semibold leading-snug text-white">
                              &ldquo;{activeRoast.bangla}&rdquo;
                            </p>
                            <p className="mt-2 line-clamp-2 text-[11px] leading-snug text-[#94A0B2]">
                              {activeRoast.english}
                            </p>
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
                            <span className="text-[11px] font-medium text-[#9CC2FF]">
                              Deep Focus Sprint
                            </span>
                            <p className="mt-1 font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">
                              {formattedFocusTime}
                            </p>
                            <p className="mt-1 text-[11px] text-[#94A0B2]">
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
                            <span className="text-[11px] font-semibold text-[#F59E0B]">
                              Snooze Denied
                            </span>
                            <p className="mt-1.5 text-sm font-semibold leading-snug text-white">
                              &ldquo;৫ মিনিট snooze মানেই আরও ১ ঘণ্টা নষ্ট! এখনই শুরু করো।&rdquo;
                            </p>
                            <p className="mt-1.5 text-[11px] text-[#94A0B2]">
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
                            className="rounded-lg bg-[#2F7BFF] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1E66E5] cursor-pointer"
                          >
                            Focus 25m
                          </button>
                          <button
                            type="button"
                            onClick={handleSnoozePushback}
                            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-[#CBD2DF] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                          >
                            Snooze
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Knurled Digital Crown (Click to Cycle Roast) */}
              <button
                type="button"
                onClick={handleNextRoast}
                title="Press Crown: Next AI Roast"
                aria-label="Press digital crown to cycle next AI roast"
                className="absolute top-24 -right-3 flex h-14 w-3.5 items-center justify-center rounded-r-md border border-white/25 bg-gradient-to-b from-[#4B5563] via-[#272C35] to-[#11141A] transition-transform hover:translate-x-0.5 active:scale-95 cursor-pointer"
              />

              {/* Interactive Side Action Button (Click to Start Focus Timer) */}
              <button
                type="button"
                onClick={handleStartFocus}
                title="Press Action Button: Start 25m Focus Sprint"
                aria-label="Press side action button to start 25 minute focus timer"
                className="absolute bottom-24 -right-2.5 h-11 w-2.5 rounded-r-md border border-[#2F7BFF]/50 bg-[#1E3A8A] transition-colors hover:bg-[#2F7BFF] cursor-pointer"
              />
            </motion.div>

            {/* Bottom Strap Band */}
            <div
              aria-hidden="true"
              className="h-10 w-36 rounded-b-2xl border-x border-b border-white/10 bg-gradient-to-t from-[#171B23] to-[#0E1117]"
            />

            <p className="mt-3 text-center text-xs text-[#8B96A8]">
              Tip: Click the watch crown to cycle roasts or use the OLED buttons directly.
            </p>
          </div>

          {/* Control Panel & Context Breakdown (Right 6 Cols) */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A0B2]">
                <span className="font-medium text-[#9CC2FF]">{activeMode.name} Active</span>
                <span className="font-mono tabular-nums">
                  Alert {(roastIndex % activeMode.roasts.length) + 1} of {activeMode.roasts.length}
                </span>
              </div>

              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                &ldquo;{activeRoast.bangla}&rdquo;
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A3AEBE]">
                {activeRoast.english}
              </p>

              {/* Biometric & Detection Context Grid */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#06070A] p-3.5">
                  <p className="text-[11px] font-medium text-[#8B96A8]">Voice Tone</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {activeRoast.voiceTone}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#06070A] p-3.5">
                  <p className="text-[11px] font-medium text-[#8B96A8]">Trigger Sensor</p>
                  <p className="mt-1 text-sm font-semibold text-white tabular-nums">
                    {activeRoast.triggerContext}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#06070A] p-3.5">
                  <p className="text-[11px] font-medium text-[#8B96A8]">Bio Reading</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#9CC2FF] tabular-nums">
                    {activeRoast.heartRateBpm} BPM · {activeRoast.idleMinutes}m idle
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#8B96A8]">
                Detection logic: {activeMode.detectionRule}
              </p>
            </div>

            {/* Simulator Interactive Action Buttons */}
            <div className="flex flex-col gap-3 border-t border-white/10 pt-6">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => triggerVoiceEffect(activeRoast.english)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2F7BFF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E66E5] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Play Voice Alert</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextRoast}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#121620] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/30 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                  <span>Next Roast</span>
                </button>

                <button
                  type="button"
                  onClick={handleStartFocus}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0D1017] px-4 py-2.5 text-sm font-medium text-[#CBD2DF] transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  <span>Start 25m Focus</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSnoozePushback}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A0B2] transition-colors hover:text-white cursor-pointer"
                >
                  <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Test &ldquo;Snooze 5m&rdquo; pushback</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectModeForRegistration(activeMode.name)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9CC2FF] transition-colors hover:text-white cursor-pointer"
                >
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reserve NW-01 with {activeMode.name}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
