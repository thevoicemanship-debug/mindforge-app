import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAINWAVE_CONFIGS, BrainwaveState } from '@/lib/meditations';

const BRAINWAVE_MEDITATION_MAP: Record<BrainwaveState, { methods: string; color: string; icon: string }> = {
  delta: { methods: '#7 Falling Leaf', color: 'from-indigo-600 to-blue-800', icon: '🌊' },
  theta: { methods: '#8 Dream Bridge', color: 'from-purple-600 to-indigo-700', icon: '🌙' },
  alpha: { methods: '#1 Golden Gap / #2 Hollow Reed', color: 'from-emerald-500 to-teal-600', icon: '🍃' },
  gamma: { methods: '#4 Third Eye Light', color: 'from-amber-500 to-orange-600', icon: '⚡' },
};

const PILLARS = [
  {
    icon: '❤️',
    title: 'The Vagus Nerve & HRV',
    text: 'Techniques focusing on the Heart Center or Breath Gaps directly stimulate the Vagus Nerve. This triggers the Parasympathetic Nervous System, lowering cortisol and increasing your Heart Rate Variability (HRV) — the primary marker of physical resilience to stress.',
  },
  {
    icon: '🧠',
    title: 'Sensory Gating (The Thalamus)',
    text: 'By focusing intensely on a single "Object of Power" (like a sound or a pinpoint of light), we tell the brain\'s "Secretary" (the Thalamus) to ignore all other distractions. This creates Neural Coherence, where different parts of the brain finally start "talking" in synchronized rhythm.',
  },
  {
    icon: '🔬',
    title: 'Interoceptive Awareness',
    text: 'VBT is unique because it uses internal sensations (the feeling of being "hollow" or the "pulse"). Research shows that practicing Interoception thickens the Insular Cortex of the brain, improving emotional regulation and making you less reactive to triggers.',
  },
];

export default function NeuroscienceInfo() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-8">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left group"
      >
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-card border border-border hover:border-primary/30 transition-all">
          <div className="flex items-center gap-3">
            <span className="text-xl">🧬</span>
            <div>
              <h3 className="font-display font-bold text-sm text-foreground">The Neuroscience of VBT</h3>
              <p className="text-xs text-muted-foreground">Bridging Ancient Wisdom & Brainwave Entrainment</p>
            </div>
          </div>
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            className="text-muted-foreground"
          >
            ▼
          </motion.span>
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="overflow-hidden"
          >
            <div className="px-2 pt-4 space-y-6">
              {/* Intro */}
              <p className="text-sm text-muted-foreground leading-relaxed">
                While the Vigyan Bhairava Tantra was composed over a thousand years ago, its 112 dharanas align
                perfectly with modern understandings of <strong className="text-foreground">Neuroplasticity</strong> and{' '}
                <strong className="text-foreground">Biofeedback</strong>. By using specific sensory anchors, these
                meditations shift the brain from "Stress Mode" to "Restoration Mode."
              </p>

              {/* Brainwave cards */}
              <div>
                <h4 className="font-display font-bold text-foreground flex items-center gap-2 mb-3">
                  📡 The Brainwave Shift
                </h4>
                <div className="grid gap-3">
                  {(Object.keys(BRAINWAVE_CONFIGS) as BrainwaveState[]).map((key) => {
                    const cfg = BRAINWAVE_CONFIGS[key];
                    const mapping = BRAINWAVE_MEDITATION_MAP[key];
                    return (
                      <div
                        key={key}
                        className="rounded-xl overflow-hidden border border-border"
                      >
                        <div className={`bg-gradient-to-r ${mapping.color} px-4 py-2 flex items-center justify-between`}>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{mapping.icon}</span>
                            <span className="font-bold text-white text-sm">{cfg.label}</span>
                            <span className="text-white/70 text-xs">{cfg.frequencyRange}</span>
                          </div>
                        </div>
                        <div className="px-4 py-3 bg-card space-y-1">
                          <p className="text-xs text-muted-foreground">{cfg.benefit}</p>
                          <p className="text-xs text-primary font-medium">VBT Match: {mapping.methods}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Three Pillars */}
              <div>
                <h4 className="font-display font-bold text-foreground flex items-center gap-2 mb-3">
                  🔬 The Three Pillars of VBT Biofeedback
                </h4>
                <div className="grid gap-3">
                  {PILLARS.map((p, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{p.icon}</span>
                        <h5 className="font-display font-bold text-sm text-foreground">{p.title}</h5>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{p.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Headphones note */}
              <div className="rounded-xl bg-muted/50 border border-border p-3 flex items-start gap-3">
                <span className="text-lg">🎧</span>
                <p className="text-xs text-muted-foreground">
                  <strong className="text-foreground">Use stereo headphones</strong> for the full binaural beats experience.
                  The two slightly different frequencies in each ear create the brainwave entrainment effect.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
