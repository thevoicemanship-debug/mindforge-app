import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Exercise } from '@/lib/types';
import { EXERCISES } from '@/lib/exercises';
import { toast } from 'sonner';

interface EmotionalWellnessProps {
  onStartExercise: (exercise: Exercise) => void;
  onNavigateToMeditate?: () => void;
}

const EMOTIONS = [
  { id: 'stressed', emoji: '😰', label: 'Stressed', color: 'bg-destructive/10 border-destructive/20 text-destructive' },
  { id: 'anxious', emoji: '😟', label: 'Anxious', color: 'bg-amber-500/10 border-amber-500/20 text-amber-600' },
  { id: 'sad', emoji: '😢', label: 'Sad', color: 'bg-blue-500/10 border-blue-500/20 text-blue-600' },
  { id: 'angry', emoji: '😠', label: 'Angry', color: 'bg-red-500/10 border-red-500/20 text-red-600' },
  { id: 'confused', emoji: '😕', label: 'Confused', color: 'bg-purple-500/10 border-purple-500/20 text-purple-600' },
  { id: 'agitated', emoji: '😤', label: 'Agitated', color: 'bg-orange-500/10 border-orange-500/20 text-orange-600' },
  { id: 'desperate', emoji: '😩', label: 'Desperate', color: 'bg-rose-500/10 border-rose-500/20 text-rose-600' },
  { id: 'calm', emoji: '😌', label: 'Calm', color: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' },
  { id: 'happy', emoji: '😊', label: 'Happy', color: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600' },
  { id: 'energized', emoji: '⚡', label: 'Energized', color: 'bg-sky-500/10 border-sky-500/20 text-sky-600' },
];

const CONTEXTS = [
  { id: 'work', emoji: '💼', label: 'Work' },
  { id: 'family', emoji: '👨‍👩‍👧', label: 'Family' },
  { id: 'health', emoji: '🏥', label: 'Health' },
  { id: 'relationships', emoji: '❤️', label: 'Relationships' },
  { id: 'finances', emoji: '💰', label: 'Finances' },
  { id: 'social', emoji: '🤝', label: 'Social' },
  { id: 'self', emoji: '🪞', label: 'Self-image' },
  { id: 'other', emoji: '🔮', label: 'Other' },
];

const EMOTION_EXERCISES: Record<string, { exerciseIds: string[]; tips: string[] }> = {
  stressed: {
    exerciseIds: ['n-back', 'reaction-speed'],
    tips: ['Deep breathing: inhale 4s, hold 4s, exhale 6s', 'Progressive muscle relaxation for 5 minutes', 'Step outside for a short walk'],
  },
  anxious: {
    exerciseIds: ['stroop', 'task-switch'],
    tips: ['Ground yourself: name 5 things you see, 4 you hear, 3 you touch', '5-minute mindful breathing', 'Write down your worries — it externalizes them'],
  },
  sad: {
    exerciseIds: ['word-fluency', 'alternative-uses'],
    tips: ['Reach out to a friend or loved one', 'Listen to uplifting music', 'Journaling about 3 things you\'re grateful for'],
  },
  angry: {
    exerciseIds: ['stroop', 'reaction-speed'],
    tips: ['Count slowly to 10 before reacting', 'Physical exercise: even 10 jumping jacks help', 'Write an unsent letter expressing your feelings'],
  },
  confused: {
    exerciseIds: ['pattern-sequence', 'lateral-thinking'],
    tips: ['Break the problem into smaller pieces', 'Talk it out with someone you trust', 'Take a 15-minute break and return fresh'],
  },
  agitated: {
    exerciseIds: ['reaction-speed', 'stroop'],
    tips: ['Splash cold water on your face', 'Progressive muscle relaxation', 'Listen to calming nature sounds'],
  },
  desperate: {
    exerciseIds: ['word-fluency', 'n-back'],
    tips: ['Reach out to someone you trust', 'Remember: this feeling is temporary', 'Focus on one small actionable step'],
  },
  calm: {
    exerciseIds: ['visual-creativity', 'lateral-thinking'],
    tips: ['Great time for creative exploration', 'Try a challenging exercise to push your limits', 'Practice gratitude journaling'],
  },
  happy: {
    exerciseIds: ['alternative-uses', 'visual-creativity'],
    tips: ['Channel this energy into creative tasks', 'Share your positivity with others', 'Set ambitious goals while motivated'],
  },
  energized: {
    exerciseIds: ['reaction-speed', 'alternative-uses'],
    tips: ['Perfect time for speed and creativity exercises', 'Tackle your most challenging tasks', 'Use this energy for physical exercise too'],
  },
};

interface CheckinEntry {
  emotion: string;
  intensity: number;
  created_at: string;
}

export default function EmotionalWellness({ onStartExercise, onNavigateToMeditate }: EmotionalWellnessProps) {
  const [step, setStep] = useState<'select' | 'intensity' | 'context' | 'recommendation'>('select');
  const [emotion, setEmotion] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [context, setContext] = useState('');
  const [triggerText, setTriggerText] = useState('');
  const [saving, setSaving] = useState(false);
  const [recentCheckins, setRecentCheckins] = useState<CheckinEntry[]>([]);

  useEffect(() => {
    loadRecentCheckins();
  }, []);

  async function loadRecentCheckins() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('emotion_checkins')
      .select('emotion, intensity, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(7);
    if (data) setRecentCheckins(data);
  }

  async function saveCheckin(recommendedExerciseId?: string) {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }

    await supabase.from('emotion_checkins').insert({
      user_id: user.id,
      emotion,
      intensity,
      context: context || null,
      trigger_description: triggerText || null,
      recommended_exercise_id: recommendedExerciseId || null,
    });

    toast.success('Check-in saved!');
    setSaving(false);
    loadRecentCheckins();
  }

  function handleEmotionSelect(id: string) {
    setEmotion(id);
    setStep('intensity');
  }

  function handleIntensityNext() {
    setStep('context');
  }

  async function handleContextNext() {
    const rec = EMOTION_EXERCISES[emotion];
    const exerciseId = rec?.exerciseIds[0];
    await saveCheckin(exerciseId);
    setStep('recommendation');
  }

  const selectedEmotion = EMOTIONS.find(e => e.id === emotion);
  const recommendations = EMOTION_EXERCISES[emotion];
  const recommendedExercises = recommendations?.exerciseIds
    .map(id => EXERCISES.find(e => e.id === id))
    .filter(Boolean) as Exercise[];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-xl font-display font-bold text-foreground mb-1">🧘 MindCheck</h2>
        <p className="text-sm text-muted-foreground">Track your emotions and get personalized exercises to feel better</p>
      </motion.div>

      <AnimatePresence mode="wait">
        {step === 'select' && (
          <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <p className="text-sm font-medium text-foreground">How are you feeling right now?</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {EMOTIONS.map(e => (
                <button
                  key={e.id}
                  onClick={() => handleEmotionSelect(e.id)}
                  className={`p-3 rounded-xl border text-center transition-all hover:scale-105 ${e.color}`}
                >
                  <span className="text-2xl block mb-1">{e.emoji}</span>
                  <span className="text-xs font-medium">{e.label}</span>
                </button>
              ))}
            </div>

            {/* Recent check-ins */}
            {recentCheckins.length > 0 && (
              <div className="bg-card rounded-2xl p-4 shadow-soft border border-border">
                <h3 className="text-sm font-bold text-foreground mb-3">Recent Check-ins</h3>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {recentCheckins.map((c, i) => {
                    const em = EMOTIONS.find(e => e.id === c.emotion);
                    return (
                      <div key={i} className="flex-shrink-0 text-center p-2 rounded-lg bg-muted min-w-[60px]">
                        <span className="text-lg">{em?.emoji || '❓'}</span>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(c.created_at).toLocaleDateString(undefined, { weekday: 'short' })}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {step === 'intensity' && selectedEmotion && (
          <motion.div key="intensity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
            <div className="bg-card rounded-2xl p-6 shadow-soft border border-border space-y-5">
              <div className="text-center">
                <span className="text-4xl">{selectedEmotion.emoji}</span>
                <p className="text-sm font-medium text-foreground mt-2">How intense is this feeling?</p>
              </div>

              <div className="space-y-3">
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={intensity}
                  onChange={e => setIntensity(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Mild</span>
                  <span className="text-lg font-bold text-foreground">{intensity}/10</span>
                  <span>Intense</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button onClick={() => setStep('select')} className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground text-sm font-medium hover:bg-accent transition-colors">
                  ← Back
                </button>
                <button onClick={handleIntensityNext} className="flex-1 py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity">
                  Next →
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'context' && (
          <motion.div key="context" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <div className="bg-card rounded-2xl p-6 shadow-soft border border-border space-y-5">
              <p className="text-sm font-medium text-foreground">What's this related to? <span className="text-muted-foreground">(optional)</span></p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CONTEXTS.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setContext(c.id === context ? '' : c.id)}
                    className={`p-2.5 rounded-xl text-sm font-medium transition-all border ${
                      context === c.id
                        ? 'gradient-warm text-primary-foreground border-transparent shadow-warm'
                        : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                    }`}
                  >
                    {c.emoji} {c.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Want to add more detail? <span className="text-xs">(stays private)</span></label>
                <textarea
                  value={triggerText}
                  onChange={e => setTriggerText(e.target.value)}
                  placeholder="What triggered this feeling..."
                  maxLength={500}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm resize-none"
                />
              </div>

              <div className="flex gap-2">
                <button onClick={() => setStep('intensity')} className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground text-sm font-medium hover:bg-accent transition-colors">
                  ← Back
                </button>
                <button onClick={handleContextNext} disabled={saving} className="flex-1 py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity disabled:opacity-50">
                  {saving ? 'Saving…' : 'Get Recommendations →'}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'recommendation' && recommendations && (
          <motion.div key="recommendation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <div className="bg-card rounded-2xl p-6 shadow-soft border border-border space-y-5">
              <div className="text-center">
                <span className="text-3xl">{selectedEmotion?.emoji}</span>
                <h3 className="text-base font-bold text-foreground mt-2">
                  {['calm', 'happy', 'energized'].includes(selectedEmotion?.id || '')
                    ? `Great that you're feeling ${selectedEmotion?.label.toLowerCase()}! Here's how to sustain it`
                    : `Here's what can help when you're feeling ${selectedEmotion?.label.toLowerCase()}`}
                </h3>
              </div>

              {/* Quick tips */}
              <div>
                <h4 className="text-sm font-bold text-foreground mb-2">
                  {['calm', 'happy', 'energized'].includes(selectedEmotion?.id || '') ? '✨ Tips to Keep It Going' : '💡 Quick Relief Tips'}
                </h4>
                <div className="space-y-2">
                  {recommendations.tips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-muted/50">
                      <span className="text-xs text-primary font-bold mt-0.5">{i + 1}.</span>
                      <p className="text-sm text-foreground">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended exercises */}
              <div>
                <h4 className="text-sm font-bold text-foreground mb-2">🏋️ Recommended Exercises</h4>
                <div className="space-y-2">
                  {recommendedExercises.map(ex => (
                    <button
                      key={ex.id}
                      onClick={() => onStartExercise(ex)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-muted hover:bg-accent border border-border transition-all text-left"
                    >
                      <span className="text-2xl">{ex.icon}</span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">{ex.name}</p>
                        <p className="text-xs text-muted-foreground">{ex.description}</p>
                      </div>
                      <span className="text-primary text-sm font-medium">Play →</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Meditation recommendation */}
              {['stressed', 'anxious', 'sad', 'angry', 'agitated', 'desperate'].includes(emotion) && onNavigateToMeditate && (
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <h4 className="text-sm font-bold text-foreground mb-2">🕉️ Try a Guided Meditation</h4>
                  <p className="text-xs text-muted-foreground mb-3">
                    {emotion === 'stressed' || emotion === 'anxious' ? 'The Golden Gap and Sensory Oneness meditations can help calm your nervous system.' :
                     emotion === 'sad' || emotion === 'desperate' ? 'The Heart Center and Hollow Reed meditations promote emotional healing.' :
                     'The Falling Leaf and Dream Bridge meditations help release tension.'}
                  </p>
                  <button
                    onClick={onNavigateToMeditate}
                    className="w-full py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity"
                  >
                    🕉️ Go to Meditate →
                  </button>
                </div>
              )}

              <button
                onClick={() => { setStep('select'); setEmotion(''); setContext(''); setTriggerText(''); setIntensity(5); }}
                className="w-full py-2.5 rounded-xl bg-muted text-muted-foreground text-sm font-medium hover:bg-accent transition-colors"
              >
                Done — Back to Check-in
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
