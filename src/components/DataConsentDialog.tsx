import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface DataConsentDialogProps {
  onConsent: (accepted: boolean) => void;
}

const SHARED_DATA_POINTS = [
  { icon: '🧠', label: 'Cognitive performance trends', detail: 'Aggregated scores, never individual answers' },
  { icon: '📊', label: 'Usage patterns', detail: 'When & how often exercises are used' },
  { icon: '👤', label: 'Demographics', detail: 'Age group, occupation category — never name or email' },
  { icon: '💡', label: 'Emotional wellness trends', detail: 'Anonymized mood patterns, no personal context' },
];

const PREMIUM_FEATURES = [
  { icon: '📈', label: 'Advanced Analytics', detail: 'Deep-dive cognitive trend analysis' },
  { icon: '🎯', label: 'Personalized Plans', detail: 'AI-curated training schedules' },
  { icon: '🏆', label: 'Extended Leaderboard', detail: 'Global rankings with detailed breakdowns' },
  { icon: '🧘', label: 'Wellness Insights', detail: 'Mood-cognition correlation reports' },
];

export default function DataConsentDialog({ onConsent }: DataConsentDialogProps) {
  const [step, setStep] = useState<'info' | 'details'>('info');

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-6">
          <motion.div className="text-5xl mb-3" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 3, repeat: Infinity }}>
            🔒
          </motion.div>
          <h1 className="text-2xl font-display font-bold text-foreground">Your Data, Your Choice</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Help improve brain science research while unlocking premium features
          </p>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-soft border border-border space-y-5">
          <AnimatePresence mode="wait">
            {step === 'info' ? (
              <motion.div key="info" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                {/* What you get */}
                <div>
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full gradient-warm flex items-center justify-center text-xs text-primary-foreground">✓</span>
                    Premium features you unlock
                  </h3>
                  <div className="space-y-2">
                    {PREMIUM_FEATURES.map(f => (
                      <div key={f.label} className="flex items-start gap-3 p-2.5 rounded-xl bg-muted/50">
                        <span className="text-lg">{f.icon}</span>
                        <div>
                          <p className="text-sm font-medium text-foreground">{f.label}</p>
                          <p className="text-xs text-muted-foreground">{f.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button onClick={() => setStep('details')} className="text-xs text-primary font-medium hover:underline">
                  What data is shared? →
                </button>

                <div className="space-y-2.5">
                  <button
                    onClick={() => onConsent(true)}
                    className="w-full py-3 rounded-xl gradient-warm text-primary-foreground font-semibold shadow-warm hover:opacity-90 transition-opacity"
                  >
                    Enable & Unlock Premium ✨
                  </button>
                  <button
                    onClick={() => onConsent(false)}
                    className="w-full py-3 rounded-xl bg-muted text-muted-foreground font-medium hover:bg-accent transition-colors text-sm"
                  >
                    Continue with Free Plan
                  </button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  You can change this anytime in Profile Settings. No personally identifiable information is ever shared.
                </p>
              </motion.div>
            ) : (
              <motion.div key="details" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-foreground mb-3">What we share (anonymized)</h3>
                  <div className="space-y-2">
                    {SHARED_DATA_POINTS.map(d => (
                      <div key={d.label} className="flex items-start gap-3 p-2.5 rounded-xl bg-muted/50">
                        <span className="text-lg">{d.icon}</span>
                        <div>
                          <p className="text-sm font-medium text-foreground">{d.label}</p>
                          <p className="text-xs text-muted-foreground">{d.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-primary/5 border border-primary/10">
                  <h4 className="text-xs font-bold text-foreground mb-1">🛡️ Privacy guarantees</h4>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• Data is fully anonymized before sharing</li>
                    <li>• Your name, email, and identifiers are never included</li>
                    <li>• Used only for aggregated research insights</li>
                    <li>• You can revoke consent anytime</li>
                  </ul>
                </div>

                <button onClick={() => setStep('info')} className="text-xs text-primary font-medium hover:underline">
                  ← Back
                </button>

                <div className="space-y-2.5">
                  <button onClick={() => onConsent(true)} className="w-full py-3 rounded-xl gradient-warm text-primary-foreground font-semibold shadow-warm hover:opacity-90 transition-opacity">
                    I Agree — Unlock Premium ✨
                  </button>
                  <button onClick={() => onConsent(false)} className="w-full py-3 rounded-xl bg-muted text-muted-foreground font-medium hover:bg-accent transition-colors text-sm">
                    Continue with Free Plan
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
