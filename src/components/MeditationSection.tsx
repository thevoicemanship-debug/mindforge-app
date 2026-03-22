import { useState } from 'react';
import { motion } from 'framer-motion';
import { MEDITATIONS, MeditationScript, BRAINWAVE_CONFIGS } from '@/lib/meditations';
import MeditationPlayer from '@/components/MeditationPlayer';
import NeuroscienceInfo from '@/components/NeuroscienceInfo';

export default function MeditationSection() {
  const [activeMeditation, setActiveMeditation] = useState<MeditationScript | null>(null);

  if (activeMeditation) {
    return <MeditationPlayer meditation={activeMeditation} onBack={() => setActiveMeditation(null)} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="font-display text-2xl font-bold text-foreground">🕉️ Inner Stillness</h2>
        <p className="text-muted-foreground text-sm max-w-lg mx-auto">
          10 guided meditations from the Vigyan Bhairava Tantra — ancient techniques for modern minds.
          7-minute sessions are free. Unlock 21-minute Deep Dives for deeper practice.
        </p>
      </div>

      {/* Meditation cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {MEDITATIONS.map((m, i) => (
          <motion.button
            key={m.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => setActiveMeditation(m)}
            className="group relative overflow-hidden rounded-2xl bg-card border border-border p-5 text-left hover:border-primary/30 hover:shadow-lg transition-all duration-300"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                {m.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-display font-bold text-foreground text-sm">{m.title}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{m.subtitle}</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{m.description}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium">⚡ 7 min Free</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 font-medium">🌊 21 min</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
                    🎧 {BRAINWAVE_CONFIGS[m.defaultBrainwave].label}
                  </span>
                </div>
              </div>
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">▶</div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Neuroscience info */}
      <NeuroscienceInfo />

      {/* Attribution */}
      <p className="text-center text-xs text-muted-foreground/60">
        Based on the 112 meditation techniques of the Vigyan Bhairava Tantra
      </p>
    </div>
  );
}
