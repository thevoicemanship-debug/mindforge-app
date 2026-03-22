import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Exercise, CognitiveArea, COGNITIVE_AREA_INFO } from '@/lib/types';

import brainMemory from '@/assets/brain-memory.png';
import brainAttention from '@/assets/brain-attention.png';
import brainLogic from '@/assets/brain-logic.png';
import brainSpeed from '@/assets/brain-speed.png';
import brainFlexibility from '@/assets/brain-flexibility.png';
import brainLanguage from '@/assets/brain-language.png';

const BRAIN_IMAGES: Record<CognitiveArea, string> = {
  memory: brainMemory,
  attention: brainAttention,
  logic: brainLogic,
  speed: brainSpeed,
  flexibility: brainFlexibility,
  language: brainLanguage,
  creativity: brainFlexibility, // reuse flexibility brain image for creativity
};

// Fun, aspirational goal statements per cognitive area
const ASPIRATIONAL_GOALS: Record<CognitiveArea, { headline: string; subtext: string; emoji: string }[]> = {
  memory: [
    { headline: "Remember every name at the party", subtext: "In 4 weeks of daily training, your recall sharpens like a detective's", emoji: "🕵️" },
    { headline: "Never forget where you put your keys", subtext: "6 weeks to build a memory palace worthy of Sherlock Holmes", emoji: "🔑" },
    { headline: "Ace every exam without cramming", subtext: "Build photographic-level recall in 8 weeks", emoji: "🎓" },
  ],
  attention: [
    { headline: "Focus like a Zen master in a storm", subtext: "4 weeks to unshakeable concentration", emoji: "🧘" },
    { headline: "Read an entire book without checking your phone", subtext: "Rewire your attention span in 6 weeks", emoji: "📖" },
    { headline: "Enter flow state on command", subtext: "Master deep focus like elite athletes do", emoji: "⚡" },
  ],
  logic: [
    { headline: "Solve puzzles like a chess grandmaster", subtext: "Sharpen your strategic thinking in 6 weeks", emoji: "♟️" },
    { headline: "Think 5 steps ahead in every decision", subtext: "Build Sherlock-level deductive reasoning", emoji: "🧩" },
    { headline: "Crack any problem like a Silicon Valley engineer", subtext: "8 weeks to elite problem-solving skills", emoji: "💡" },
  ],
  speed: [
    { headline: "Reflexes like Spider-Man", subtext: "In 6 weeks, react faster than you ever thought possible", emoji: "🕷️" },
    { headline: "Process information at the speed of light", subtext: "4 weeks to dramatically faster mental processing", emoji: "⚡" },
    { headline: "Make split-second decisions like an F1 driver", subtext: "Train your brain's reaction circuits in 8 weeks", emoji: "🏎️" },
  ],
  flexibility: [
    { headline: "Switch gears like a jazz musician", subtext: "4 weeks to fluid mental adaptability", emoji: "🎷" },
    { headline: "Thrive in chaos like a battlefield commander", subtext: "Master task-switching in 6 weeks of training", emoji: "🎖️" },
    { headline: "Adapt to anything life throws at you", subtext: "Build mental agility that rivals a gymnast's body", emoji: "🤸" },
  ],
  language: [
    { headline: "Speak with the eloquence of a poet", subtext: "6 weeks to sharper verbal fluency", emoji: "✍️" },
    { headline: "Win every debate and negotiation", subtext: "Build razor-sharp verbal reasoning in 8 weeks", emoji: "🎤" },
    { headline: "Find the perfect word, every time", subtext: "Expand your mental vocabulary vault in 4 weeks", emoji: "📚" },
  ],
  creativity: [
    { headline: "Think like Leonardo da Vinci", subtext: "6 weeks to unlock radical creative thinking", emoji: "🎨" },
    { headline: "See solutions nobody else can see", subtext: "Train your brain to break out of conventional thinking", emoji: "🔮" },
    { headline: "Become an idea machine", subtext: "Generate 10x more original ideas in 4 weeks", emoji: "💡" },
  ],
};

interface BrainIntroProps {
  exercise: Exercise;
  onContinue: () => void;
  onBack: () => void;
}

export default function BrainIntro({ exercise, onContinue, onBack }: BrainIntroProps) {
  const [phase, setPhase] = useState<'brain' | 'goal'>('brain');
  const [goalIndex] = useState(() => Math.floor(Math.random() * 3));
  const info = COGNITIVE_AREA_INFO[exercise.cognitiveArea];
  const brainImage = BRAIN_IMAGES[exercise.cognitiveArea];
  const goal = ASPIRATIONAL_GOALS[exercise.cognitiveArea][goalIndex];

  useEffect(() => {
    const timer = setTimeout(() => setPhase('goal'), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a1628] flex flex-col items-center justify-center p-4 overflow-hidden relative">
      {/* Particle background */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-primary/30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {phase === 'brain' && (
          <motion.div
            key="brain"
            className="flex flex-col items-center text-center z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.6 }}
          >
            {/* Back button */}
            <button
              onClick={onBack}
              className="absolute top-6 left-6 text-white/50 hover:text-white/80 transition-colors text-sm"
            >
              ← Back
            </button>

            {/* Brain image with glow and rotation */}
            <motion.div
              className="relative w-72 h-72 sm:w-96 sm:h-96"
              animate={{ rotateY: [0, 8, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Glow ring */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${info.color === 'sky' ? 'hsl(200, 60%, 55%)' : 'hsl(var(--primary))'} 0%, transparent 70%)`,
                  filter: 'blur(40px)',
                }}
                animate={{ opacity: [0.3, 0.6, 0.3], scale: [0.9, 1.05, 0.9] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              <img
                src={brainImage}
                alt={`Brain region: ${exercise.brainRegion}`}
                className="w-full h-full object-contain relative z-10 drop-shadow-2xl"
              />
            </motion.div>

            {/* Region label */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6"
            >
              <p className="text-white/50 text-sm font-medium tracking-widest uppercase mb-1">
                Activating
              </p>
              <h2 className="text-white text-2xl sm:text-3xl font-display font-bold">
                {exercise.brainRegion}
              </h2>
              <div className="flex items-center justify-center gap-2 mt-3">
                <span className="text-xl">{info.icon}</span>
                <span className="text-white/70 text-sm font-medium">{info.label} Training</span>
              </div>
            </motion.div>

            {/* Pulse indicator */}
            <motion.div
              className="mt-8 flex gap-1.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  className="w-2 h-2 rounded-full bg-primary"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }}
                />
              ))}
            </motion.div>
          </motion.div>
        )}

        {phase === 'goal' && (
          <motion.div
            key="goal"
            className="flex flex-col items-center text-center z-10 max-w-lg px-6"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            {/* Back button */}
            <button
              onClick={onBack}
              className="absolute top-6 left-6 text-white/50 hover:text-white/80 transition-colors text-sm"
            >
              ← Back
            </button>

            {/* Goal emoji */}
            <motion.div
              className="text-7xl mb-6"
              animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {goal.emoji}
            </motion.div>

            {/* Aspirational headline */}
            <motion.h1
              className="text-white text-3xl sm:text-4xl font-display font-bold leading-tight mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {goal.headline}
            </motion.h1>

            <motion.p
              className="text-white/60 text-base sm:text-lg mb-2"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {goal.subtext}
            </motion.p>

            {/* Exercise name pill */}
            <motion.div
              className="mt-4 flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <span className="text-lg">{exercise.icon}</span>
              <span className="text-white/80 text-sm font-medium">{exercise.name}</span>
              <span className="text-white/40 text-xs">•</span>
              <span className="text-white/60 text-xs">{exercise.brainRegion}</span>
            </motion.div>

            {/* CTA */}
            <motion.button
              onClick={onContinue}
              className="mt-10 px-10 py-4 rounded-2xl gradient-warm text-primary-foreground font-bold text-lg shadow-warm hover:opacity-90 transition-all"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              Let's Train →
            </motion.button>

            <motion.p
              className="text-white/30 text-xs mt-6 max-w-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              ⚠️ Results vary based on consistency, age, baseline ability, and individual neurology
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
