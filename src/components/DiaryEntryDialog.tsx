import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface DiaryEntryDialogProps {
  open: boolean;
  onClose: () => void;
  entryType: 'exercise' | 'meditation';
  exerciseId?: string;
  meditationId?: string;
  exerciseName?: string;
}

const MOODS = [
  { id: 'great', emoji: '😄', label: 'Great' },
  { id: 'good', emoji: '🙂', label: 'Good' },
  { id: 'neutral', emoji: '😐', label: 'Neutral' },
  { id: 'low', emoji: '😔', label: 'Low' },
  { id: 'stressed', emoji: '😰', label: 'Stressed' },
];

const TAGS = ['breakthrough', 'focused', 'relaxed', 'challenged', 'inspired', 'grateful', 'tired', 'peaceful'];

export default function DiaryEntryDialog({ open, onClose, entryType, exerciseId, meditationId, exerciseName }: DiaryEntryDialogProps) {
  const [moodAfter, setMoodAfter] = useState('');
  const [journalText, setJournalText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const handleSave = async () => {
    if (!journalText.trim() && !moodAfter) {
      onClose();
      return;
    }
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      await (supabase.from('diary_entries') as any).insert({
        user_id: user.id,
        entry_type: entryType,
        exercise_id: exerciseId || null,
        meditation_id: meditationId || null,
        mood_after: moodAfter || null,
        journal_text: journalText.trim(),
        tags: selectedTags,
      });

      // Award diary sticker locally
      const stored = localStorage.getItem('mindforge_data');
      if (stored) {
        const state = JSON.parse(stored);
        const sticker = state.stickers?.find((s: any) => s.id === 'first-diary');
        if (sticker && !sticker.earned) {
          sticker.earned = true;
          sticker.earnedDate = new Date().toISOString();
          localStorage.setItem('mindforge_data', JSON.stringify(state));
          toast.success('🏅 New sticker earned: Dear Diary!');
        }
      }

      toast.success('Journal entry saved! 📝');
      onClose();
    } catch {
      toast.error('Failed to save entry');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-card rounded-2xl p-6 shadow-soft border border-border w-full max-w-md max-h-[90vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          <div className="text-center mb-4">
            <span className="text-3xl">📝</span>
            <h3 className="font-display font-bold text-lg text-foreground mt-2">Quick Journal</h3>
            <p className="text-xs text-muted-foreground">
              {exerciseName ? `After: ${exerciseName}` : 'How was your session?'}
            </p>
          </div>

          {/* Mood selector */}
          <div className="mb-4">
            <p className="text-sm font-medium text-foreground mb-2">How do you feel now?</p>
            <div className="flex gap-2 justify-center">
              {MOODS.map(m => (
                <button
                  key={m.id}
                  onClick={() => setMoodAfter(m.id === moodAfter ? '' : m.id)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all border ${
                    moodAfter === m.id
                      ? 'gradient-warm text-primary-foreground border-transparent shadow-warm'
                      : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                  }`}
                >
                  <span className="text-xl">{m.emoji}</span>
                  <span className="text-[10px] font-medium">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Journal text */}
          <div className="mb-4">
            <p className="text-sm font-medium text-foreground mb-2">Reflections <span className="text-muted-foreground font-normal">(optional)</span></p>
            <textarea
              value={journalText}
              onChange={e => setJournalText(e.target.value)}
              placeholder="What did you notice? Any insights, feelings, or breakthroughs..."
              maxLength={1000}
              rows={4}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm resize-none"
            />
            <p className="text-right text-[10px] text-muted-foreground mt-1">{journalText.length}/1000</p>
          </div>

          {/* Tags */}
          <div className="mb-5">
            <p className="text-sm font-medium text-foreground mb-2">Tags</p>
            <div className="flex flex-wrap gap-2">
              {TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${
                    selectedTags.includes(tag)
                      ? 'bg-primary/10 text-primary border-primary/30'
                      : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground text-sm font-medium hover:bg-accent transition-colors"
            >
              Skip
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
