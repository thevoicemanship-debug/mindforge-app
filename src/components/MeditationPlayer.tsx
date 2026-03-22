import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MeditationScript, BrainwaveState, BRAINWAVE_CONFIGS } from '@/lib/meditations';
import { BinauralBeatsEngine } from '@/lib/binauralBeats';
import { useSubscription } from '@/hooks/useSubscription';
import { saveMeditationCompletion } from '@/lib/store';
import { supabase } from '@/integrations/supabase/client';
import { saveMeditationToDB } from '@/lib/dbService';
import DiaryEntryDialog from '@/components/DiaryEntryDialog';

interface MeditationPlayerProps {
  meditation: MeditationScript;
  onBack: () => void;
}

type SessionType = 'quick' | 'deep';

const DEFAULT_VOLUMES = { binaural: 0.15, ambient: 0.2, narration: 0.85, bell: 0.6 };

// --- Cached audio helper ---
async function fetchCachedAudio(body: Record<string, unknown>): Promise<string> {
  const response = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/meditation-audio`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify(body),
    }
  );
  if (!response.ok) throw new Error(`Audio request failed: ${response.status}`);
  const contentType = response.headers.get("Content-Type") || "";
  if (contentType.includes("application/json")) {
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.url;
  }
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

// --- Volume Mixer ---
function VolumeMixer({
  volumes,
  onChange,
  onReset,
  open,
  onToggle,
}: {
  volumes: typeof DEFAULT_VOLUMES;
  onChange: (key: keyof typeof DEFAULT_VOLUMES, val: number) => void;
  onReset: () => void;
  open: boolean;
  onToggle: () => void;
}) {
  const sliders: { key: keyof typeof DEFAULT_VOLUMES; label: string; icon: string; defaultVal: number }[] = [
    { key: 'binaural', label: 'Binaural Beats', icon: '🎧', defaultVal: DEFAULT_VOLUMES.binaural },
    { key: 'ambient', label: 'Ambient', icon: '🌿', defaultVal: DEFAULT_VOLUMES.ambient },
    { key: 'narration', label: 'Narration', icon: '🎙️', defaultVal: DEFAULT_VOLUMES.narration },
    { key: 'bell', label: 'Bell', icon: '🔔', defaultVal: DEFAULT_VOLUMES.bell },
  ];

  return (
    <div className="px-6 mb-4">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 text-white/40 hover:text-white/60 text-xs transition-colors mx-auto"
      >
        🎚️ Volume Mixer {open ? '▲' : '▼'}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
              {sliders.map(({ key, label, icon, defaultVal }) => {
                const isDefault = Math.abs(volumes[key] - defaultVal) < 0.01;
                return (
                  <div key={key} className="flex items-center gap-3">
                    <span className="text-sm w-5">{icon}</span>
                    <span className="text-xs text-white/50 w-24">{label}</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={Math.round(volumes[key] * 100)}
                      onChange={(e) => onChange(key, parseInt(e.target.value) / 100)}
                      className="flex-1 h-1 accent-amber-400 cursor-pointer"
                    />
                    <span className="text-[10px] text-white/30 w-8 text-right">
                      {Math.round(volumes[key] * 100)}%
                    </span>
                    {isDefault && (
                      <span className="text-[8px] text-amber-400/60 uppercase tracking-wider">default</span>
                    )}
                  </div>
                );
              })}
              <button
                onClick={onReset}
                className="text-[10px] text-white/30 hover:text-white/50 transition-colors"
              >
                ↺ Reset to defaults
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Brainwave Selector ---
function BrainwaveSelector({
  supported, selected, onChange,
}: {
  supported: BrainwaveState[]; selected: BrainwaveState; onChange: (b: BrainwaveState) => void;
}) {
  const colorMap: Record<BrainwaveState, string> = {
    delta: 'from-indigo-600 to-blue-800', theta: 'from-purple-600 to-indigo-700',
    alpha: 'from-emerald-500 to-teal-600', gamma: 'from-amber-500 to-orange-600',
  };
  return (
    <div className="flex justify-center px-4 mb-4">
      <div className="bg-white/5 rounded-xl p-2 flex flex-wrap gap-2 justify-center">
        <span className="text-[10px] text-white/30 uppercase tracking-wider self-center px-2">🎧 Brainwave</span>
        {supported.map((bw) => {
          const cfg = BRAINWAVE_CONFIGS[bw];
          return (
            <button key={bw} onClick={() => onChange(bw)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                bw === selected ? `bg-gradient-to-r ${colorMap[bw]} text-white shadow-lg` : 'text-white/40 hover:text-white/60'
              }`}
            >{cfg.label} · {cfg.frequencyRange}</button>
          );
        })}
      </div>
    </div>
  );
}

// --- Breathing Orb ---
function BreathingOrb({ isPlaying, sessionType, breathLabel, orbScale, breathCycle, isComplete, isDeepLocked, audioLoading }: {
  isPlaying: boolean; sessionType: SessionType; breathLabel: string; orbScale: number; breathCycle: number;
  isComplete: boolean; isDeepLocked: boolean; audioLoading: boolean;
}) {
  const qGrad = 'radial-gradient(circle at 40% 40%, rgba(251,191,36,0.6), rgba(251,146,60,0.3), rgba(234,88,12,0.1))';
  const dGrad = 'radial-gradient(circle at 40% 40%, rgba(139,92,246,0.6), rgba(99,102,241,0.3), rgba(67,56,202,0.1))';
  const qGlow = 'radial-gradient(circle, rgba(251,191,36,0.25) 0%, rgba(251,146,60,0.1) 50%, transparent 80%)';
  const dGlow = 'radial-gradient(circle, rgba(139,92,246,0.25) 0%, rgba(99,102,241,0.1) 50%, transparent 80%)';
  return (
    <motion.div className="relative z-10 flex items-center justify-center"
      animate={{ scale: isPlaying ? orbScale : 1 }} transition={{ duration: 0.8, ease: 'easeInOut' }}>
      <div className="absolute rounded-full blur-3xl" style={{ width: 200, height: 200, background: sessionType === 'quick' ? qGlow : dGlow }} />
      <motion.div className="relative rounded-full flex items-center justify-center"
        style={{ width: 140, height: 140, background: sessionType === 'quick' ? qGrad : dGrad,
          boxShadow: sessionType === 'quick' ? '0 0 60px rgba(251,191,36,0.3), inset 0 0 40px rgba(251,191,36,0.2)' : '0 0 60px rgba(139,92,246,0.3), inset 0 0 40px rgba(139,92,246,0.2)' }}
        animate={{ boxShadow: isPlaying ? (sessionType === 'quick'
          ? ['0 0 60px rgba(251,191,36,0.3), inset 0 0 40px rgba(251,191,36,0.2)', '0 0 100px rgba(251,191,36,0.5), inset 0 0 60px rgba(251,191,36,0.3)', '0 0 60px rgba(251,191,36,0.3), inset 0 0 40px rgba(251,191,36,0.2)']
          : ['0 0 60px rgba(139,92,246,0.3), inset 0 0 40px rgba(139,92,246,0.2)', '0 0 100px rgba(139,92,246,0.5), inset 0 0 60px rgba(139,92,246,0.3)', '0 0 60px rgba(139,92,246,0.3), inset 0 0 40px rgba(139,92,246,0.2)']
        ) : undefined }}
        transition={{ duration: breathCycle, repeat: Infinity, ease: 'easeInOut' }}>
        <AnimatePresence mode="wait">
          <motion.div key={breathLabel} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="text-center">
            <span className="text-white/80 text-sm font-medium tracking-wide">
              {isPlaying ? breathLabel : (isComplete ? '🙏 Complete' : (isDeepLocked ? '🔒' : 'Tap Play'))}
            </span>
            {audioLoading && <p className="text-white/30 text-[10px] mt-1">Loading audio...</p>}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// --- Main Player ---
export default function MeditationPlayer({ meditation, onBack }: MeditationPlayerProps) {
  const [sessionType, setSessionType] = useState<SessionType>('quick');
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [currentSegmentIdx, setCurrentSegmentIdx] = useState(0);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [selectedBrainwave, setSelectedBrainwave] = useState<BrainwaveState>(meditation.defaultBrainwave);
  const [volumes, setVolumes] = useState({ ...DEFAULT_VOLUMES });
  const [mixerOpen, setMixerOpen] = useState(false);
  const [showDiary, setShowDiary] = useState(false);
  const [sessionSaved, setSessionSaved] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ambientRef = useRef<HTMLAudioElement | null>(null);
  const binauralRef = useRef<BinauralBeatsEngine | null>(null);
  const bellRef = useRef<HTMLAudioElement | null>(null);
  const { subscribed, startCheckout } = useSubscription();

  const segments = sessionType === 'quick' ? meditation.quickSession : meditation.deepDive;
  const totalDuration = sessionType === 'quick' ? 7 * 60 : 21 * 60;
  const progress = Math.min(elapsed / totalDuration, 1);
  const currentSegment = segments[currentSegmentIdx];
  const breathCycle = 12;
  const breathPhase = elapsed % breathCycle;
  const isInhale = breathPhase < 4;
  const isHold = breathPhase >= 4 && breathPhase < 8;
  const breathLabel = isInhale ? 'Breathe In' : isHold ? 'Hold' : 'Breathe Out';
  const orbScale = isInhale ? 1 + (breathPhase / 4) * 0.3 : isHold ? 1.3 : 1.3 - ((breathPhase - 8) / 4) * 0.3;
  const isDeepLocked = sessionType === 'deep' && !subscribed;

  // Sync volumes to active audio elements
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volumes.narration;
    if (ambientRef.current) ambientRef.current.volume = volumes.ambient;
    if (bellRef.current) bellRef.current.volume = volumes.bell;
    binauralRef.current?.setVolume(volumes.binaural);
  }, [volumes]);

  const handleVolumeChange = (key: keyof typeof DEFAULT_VOLUMES, val: number) => {
    setVolumes(prev => ({ ...prev, [key]: val }));
  };

  // --- Audio helpers ---
  const playBell = useCallback(async () => {
    try {
      const url = await fetchCachedAudio({ type: 'sfx', cacheKey: 'sfx/bell', prompt: 'single tibetan singing bowl strike, clear resonant bell tone, meditative', duration: 5 });
      if (bellRef.current) bellRef.current.pause();
      const audio = new Audio(url);
      audio.volume = volumes.bell;
      bellRef.current = audio;
      await audio.play();
    } catch { /* non-critical */ }
  }, [volumes.bell]);

  const startAmbient = useCallback(async () => {
    try {
      const url = await fetchCachedAudio({ type: 'sfx', cacheKey: `sfx/ambient/${meditation.id}`, prompt: meditation.ambientPrompt, duration: 22 });
      if (ambientRef.current) ambientRef.current.pause();
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = volumes.ambient;
      ambientRef.current = audio;
      await audio.play();
    } catch { /* non-critical */ }
  }, [meditation.id, meditation.ambientPrompt, volumes.ambient]);

  const generateNarration = useCallback(async (text: string, segIdx: number) => {
    setAudioLoading(true);
    setAudioError(null);
    try {
      binauralRef.current?.duckForNarration(true);
      const url = await fetchCachedAudio({ type: 'tts', cacheKey: `tts/${meditation.id}/${sessionType}/${segIdx}`, text });
      if (audioRef.current) audioRef.current.pause();
      const audio = new Audio(url);
      audio.volume = volumes.narration;
      audio.onended = () => { binauralRef.current?.duckForNarration(false); };
      audioRef.current = audio;
      await audio.play();
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : "Audio error");
      binauralRef.current?.duckForNarration(false);
    } finally {
      setAudioLoading(false);
    }
  }, [meditation.id, sessionType, volumes.narration]);

  const startSession = useCallback(async () => {
    await playBell();
    const engine = new BinauralBeatsEngine();
    engine.start(selectedBrainwave, volumes.binaural);
    binauralRef.current = engine;
    startAmbient();
    setTimeout(() => { if (segments[0]?.text) generateNarration(segments[0].text, 0); }, 3000);
    setIsPlaying(true);
  }, [playBell, selectedBrainwave, startAmbient, generateNarration, segments, volumes.binaural]);

  useEffect(() => {
    if (isPlaying && currentSegment?.text && !isDeepLocked && currentSegmentIdx > 0) {
      generateNarration(currentSegment.text, currentSegmentIdx);
    }
  }, [currentSegmentIdx]);

  useEffect(() => {
    const elapsedMin = elapsed / 60;
    const idx = segments.findIndex((s, i) => {
      const next = segments[i + 1];
      return elapsedMin >= s.startMin && (!next || elapsedMin < next.startMin);
    });
    if (idx >= 0 && idx !== currentSegmentIdx) setCurrentSegmentIdx(idx);
  }, [elapsed, segments, currentSegmentIdx]);

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setElapsed(prev => {
          if (prev >= totalDuration) {
            setIsPlaying(false);
            playBell();
            // Track meditation completion
            if (!sessionSaved) {
              setSessionSaved(true);
              saveMeditationCompletion(meditation.id, sessionType);
              saveMeditationToDB(meditation.id, sessionType, selectedBrainwave, totalDuration);
              setTimeout(() => setShowDiary(true), 1500);
            }
            return totalDuration;
          }
          return prev + 1;
        });
      }, 1000);
    } else if (intervalRef.current) clearInterval(intervalRef.current);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, totalDuration, playBell, sessionSaved, meditation.id, sessionType, selectedBrainwave]);

  const stopAllAudio = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (ambientRef.current) { ambientRef.current.pause(); ambientRef.current = null; }
    if (bellRef.current) { bellRef.current.pause(); bellRef.current = null; }
    binauralRef.current?.stop();
    binauralRef.current = null;
  }, []);

  const reset = useCallback(() => { setIsPlaying(false); setElapsed(0); setCurrentSegmentIdx(0); stopAllAudio(); }, [stopAllAudio]);
  useEffect(() => () => stopAllAudio(), [stopAllAudio]);

  const switchSession = (type: SessionType) => { reset(); setSessionType(type); };

  const handlePlay = () => {
    if (isDeepLocked) { startCheckout(); return; }
    if (elapsed >= totalDuration) { reset(); return; }
    if (isPlaying) {
      setIsPlaying(false); ambientRef.current?.pause(); binauralRef.current?.duckForNarration(true);
    } else if (elapsed === 0) {
      startSession();
    } else {
      setIsPlaying(true); ambientRef.current?.play(); binauralRef.current?.duckForNarration(false);
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
  const isComplete = elapsed >= totalDuration;

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white flex flex-col">
      <header className="px-4 py-4 flex items-center justify-between">
        <button onClick={onBack} className="text-white/60 hover:text-white transition-colors text-sm flex items-center gap-1">← Back</button>
        <div className="text-center">
          <p className="text-xs text-white/40 uppercase tracking-widest">Meditation</p>
          <h1 className="text-lg font-display font-bold text-white/90">{meditation.emoji} {meditation.title}</h1>
        </div>
        <div className="w-12" />
      </header>

      <div className="flex justify-center px-4 mb-4">
        <div className="bg-white/5 rounded-full p-1 flex gap-1">
          <button onClick={() => switchSession('quick')}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${sessionType === 'quick' ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20' : 'text-white/50 hover:text-white/70'}`}
          >⚡ Quick · 7 min</button>
          <button onClick={() => switchSession('deep')}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${sessionType === 'deep' ? 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/20' : 'text-white/50 hover:text-white/70'}`}
          >🌊 Deep Dive · 21 min{!subscribed && <span className="ml-1 text-xs">🔒</span>}</button>
        </div>
      </div>

      <BrainwaveSelector supported={meditation.supportedBrainwaves} selected={selectedBrainwave}
        onChange={(bw) => { setSelectedBrainwave(bw); if (binauralRef.current?.running) { binauralRef.current.stop(); const e = new BinauralBeatsEngine(); e.start(bw, volumes.binaural); binauralRef.current = e; } }} />

      {isDeepLocked && (
        <div className="mx-6 mb-4 p-3 rounded-xl bg-gradient-to-r from-violet-500/20 to-indigo-500/20 border border-violet-500/30 text-center">
          <p className="text-sm text-white/80">🔮 Unlock all 21-minute Deep Dives for <span className="font-bold text-violet-300">$2.99/month</span></p>
          <button onClick={startCheckout} className="mt-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-500 to-indigo-500 text-white hover:shadow-lg hover:shadow-violet-500/30 transition-all">Subscribe Now</button>
        </div>
      )}

      {/* Volume Mixer */}
      <VolumeMixer volumes={volumes} onChange={handleVolumeChange}
        onReset={() => setVolumes({ ...DEFAULT_VOLUMES })} open={mixerOpen} onToggle={() => setMixerOpen(!mixerOpen)} />

      <div className="flex-1 flex flex-col items-center justify-center px-6 relative">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[1, 2, 3].map(i => (
            <motion.div key={i} className="absolute rounded-full border border-white/5"
              style={{ width: 160 + i * 60, height: 160 + i * 60 }}
              animate={{ scale: isPlaying ? [1, 1.05, 1] : 1, opacity: isPlaying ? [0.3, 0.1, 0.3] : 0.15 }}
              transition={{ duration: breathCycle, repeat: Infinity, delay: i * 0.8, ease: 'easeInOut' }} />
          ))}
        </div>

        <BreathingOrb isPlaying={isPlaying} sessionType={sessionType} breathLabel={breathLabel} orbScale={orbScale}
          breathCycle={breathCycle} isComplete={isComplete} isDeepLocked={isDeepLocked} audioLoading={audioLoading} />

        <div className="mt-4 text-center">
          <span className="text-[10px] uppercase tracking-widest text-white/25">
            {BRAINWAVE_CONFIGS[selectedBrainwave].label} · {BRAINWAVE_CONFIGS[selectedBrainwave].frequencyRange}
          </span>
        </div>

        <div className="mt-6 max-w-lg text-center min-h-[120px] flex items-center">
          <AnimatePresence mode="wait">
            <motion.p key={currentSegmentIdx} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.8 }} className="text-white/70 text-base leading-relaxed italic">
              {isPlaying || elapsed > 0 ? `"${currentSegment?.text || ''}"` : `"${segments[0]?.text || ''}"`}
            </motion.p>
          </AnimatePresence>
        </div>
        {audioError && <p className="text-red-400/70 text-xs mt-2">{audioError}</p>}
      </div>

      <div className="px-6 pb-8 space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/40 w-10 text-right">{formatTime(elapsed)}</span>
          <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div className="h-full rounded-full" style={{ width: `${progress * 100}%`,
              background: sessionType === 'quick' ? 'linear-gradient(90deg, #fbbf24, #f97316)' : 'linear-gradient(90deg, #8b5cf6, #6366f1)' }} />
          </div>
          <span className="text-xs text-white/40 w-10">{formatTime(totalDuration)}</span>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button onClick={reset} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all">↺</button>
          <button onClick={handlePlay} className="w-16 h-16 rounded-full flex items-center justify-center text-2xl transition-all"
            style={{
              background: isDeepLocked ? 'linear-gradient(135deg, #6b7280, #4b5563)' : sessionType === 'quick' ? 'linear-gradient(135deg, #fbbf24, #f97316)' : 'linear-gradient(135deg, #8b5cf6, #6366f1)',
              boxShadow: isDeepLocked ? '0 8px 30px rgba(107,114,128,0.3)' : sessionType === 'quick' ? '0 8px 30px rgba(251,191,36,0.3)' : '0 8px 30px rgba(139,92,246,0.3)',
            }}>
            {isDeepLocked ? '🔒' : isComplete ? '↺' : isPlaying ? '⏸' : '▶'}
          </button>
          <button onClick={() => setElapsed(prev => Math.min(prev + 30, totalDuration))}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all text-xs">+30s</button>
        </div>
        <p className="text-center text-xs text-white/30">{meditation.focus} · Vigyan Bhairava Tantra</p>
      </div>

      <DiaryEntryDialog
        open={showDiary}
        onClose={() => setShowDiary(false)}
        entryType="meditation"
        meditationId={meditation.id}
        exerciseName={meditation.title}
      />
    </div>
  );
}
