import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { format, parseISO, subDays, startOfDay, isAfter } from 'date-fns';
import { toast } from 'sonner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';

const MOODS = [
  { id: 'great', emoji: '😄', label: 'Great', value: 5 },
  { id: 'good', emoji: '🙂', label: 'Good', value: 4 },
  { id: 'neutral', emoji: '😐', label: 'Neutral', value: 3 },
  { id: 'low', emoji: '😔', label: 'Low', value: 2 },
  { id: 'stressed', emoji: '😰', label: 'Stressed', value: 1 },
];

const MOOD_MAP: Record<string, { emoji: string; label: string; value: number }> = {};
MOODS.forEach(m => { MOOD_MAP[m.id] = m; });

const TAGS = ['breakthrough', 'focused', 'relaxed', 'challenged', 'inspired', 'grateful', 'tired', 'peaceful', 'creative', 'anxious', 'hopeful', 'reflective'];

const MAX_TITLE_LENGTH = 80;
const MAX_JOURNAL_LENGTH = 2000;

interface DiaryEntry {
  id: string;
  created_at: string;
  entry_type: string;
  exercise_id: string | null;
  meditation_id: string | null;
  mood_before: string | null;
  mood_after: string | null;
  journal_text: string;
  tags: string[] | null;
}

export default function JournalTab() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'exercise' | 'meditation' | 'journal'>('all');
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showComposer, setShowComposer] = useState(false);

  const loadEntries = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('diary_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setEntries(data as DiaryEntry[]);
    setLoading(false);
  };

  useEffect(() => { loadEntries(); }, []);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    entries.forEach(e => e.tags?.forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  }, [entries]);

  const filtered = useMemo(() => {
    let list = entries;
    if (filterType !== 'all') list = list.filter(e => e.entry_type === filterType);
    if (filterTag) list = list.filter(e => e.tags?.includes(filterTag));
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(e =>
        e.journal_text.toLowerCase().includes(q) ||
        e.tags?.some(t => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [entries, filterType, filterTag, search]);

  const moodTrend = useMemo(() => {
    const days = 14;
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = startOfDay(subDays(new Date(), i));
      const nextDay = startOfDay(subDays(new Date(), i - 1));
      const dayEntries = entries.filter(e => {
        if (!e.mood_after) return false;
        const d = parseISO(e.created_at);
        return isAfter(d, day) && !isAfter(d, nextDay);
      });
      if (dayEntries.length > 0) {
        const avg = dayEntries.reduce((s, e) => s + (MOOD_MAP[e.mood_after!]?.value || 3), 0) / dayEntries.length;
        data.push({ name: format(day, 'MMM d'), mood: Math.round(avg * 10) / 10, entries: dayEntries.length });
      } else {
        data.push({ name: format(day, 'MMM d'), mood: null, entries: 0 });
      }
    }
    return data;
  }, [entries]);

  const moodDist = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach(e => {
      if (e.mood_after) counts[e.mood_after] = (counts[e.mood_after] || 0) + 1;
    });
    return MOODS.map(m => ({ name: `${m.emoji} ${m.label}`, count: counts[m.id] || 0 }));
  }, [entries]);

  const hasMoodData = entries.some(e => e.mood_after);

  const handleNewEntry = () => setShowComposer(true);

  const handleComposerSave = () => {
    setShowComposer(false);
    loadEntries();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-foreground">📔 Journal</h2>
          <p className="text-sm text-muted-foreground mt-1">Your personal reflections and thoughts.</p>
        </div>
        <button
          onClick={handleNewEntry}
          className="px-4 py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          ✍️ New Entry
        </button>
      </div>

      {/* Composer */}
      <AnimatePresence>
        {showComposer && (
          <JournalComposer
            onSave={handleComposerSave}
            onCancel={() => setShowComposer(false)}
          />
        )}
      </AnimatePresence>

      {/* Mood trend chart */}
      {hasMoodData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl p-5 shadow-soft border border-border">
            <h3 className="font-display text-sm font-bold text-foreground mb-3">🌊 Mood Trend (14 Days)</h3>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={moodTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(v: number) => MOODS.find(m => m.value === v)?.emoji || ''} />
                  <Tooltip content={<MoodTooltip />} />
                  <Line type="monotone" dataKey="mood" stroke="hsl(30, 80%, 55%)" strokeWidth={2.5}
                    dot={{ fill: 'hsl(30, 80%, 55%)', r: 4 }} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl p-5 shadow-soft border border-border">
            <h3 className="font-display text-sm font-bold text-foreground mb-3">📊 Mood Distribution</h3>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moodDist} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} width={90} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(145, 25%, 60%)" radius={[0, 6, 6, 0]} name="Entries" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      )}

      {/* Search & filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search journal entries..."
            className="w-full px-4 py-2.5 pl-10 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">🔍</span>
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['all', 'journal', 'exercise', 'meditation'] as const).map(t => (
            <button key={t} onClick={() => setFilterType(t)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                filterType === t ? 'gradient-warm text-primary-foreground shadow-warm' : 'bg-muted text-muted-foreground hover:bg-accent'
              }`}>
              {t === 'all' ? '📋 All' : t === 'journal' ? '✍️ Journal' : t === 'exercise' ? '🏋️ Training' : '🧘 Meditation'}
            </button>
          ))}
        </div>
      </div>

      {/* Tag filter */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filterTag && (
            <button onClick={() => setFilterTag(null)}
              className="px-3 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20">
              ✕ Clear
            </button>
          )}
          {allTags.map(tag => (
            <button key={tag} onClick={() => setFilterTag(filterTag === tag ? null : tag)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${
                filterTag === tag
                  ? 'bg-primary/10 text-primary border-primary/30'
                  : 'bg-muted text-muted-foreground border-border hover:bg-accent'
              }`}>
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Entry list */}
      {filtered.length === 0 ? (
        <div className="bg-card rounded-2xl p-10 shadow-soft border border-border text-center">
          <span className="text-5xl block mb-3">📔</span>
          <h3 className="font-display text-lg font-bold text-foreground mb-1">
            {entries.length === 0 ? 'No Journal Entries Yet' : 'No Matching Entries'}
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {entries.length === 0
              ? 'Start writing your first journal entry, or complete an exercise or meditation to log a reflection.'
              : 'Try adjusting your search or filters.'}
          </p>
          {entries.length === 0 && (
            <button onClick={handleNewEntry}
              className="px-5 py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity">
              ✍️ Write Your First Entry
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">{filtered.length} entr{filtered.length === 1 ? 'y' : 'ies'}</p>
          <AnimatePresence>
            {filtered.map((entry, i) => {
              const typeIcon = entry.entry_type === 'meditation' ? '🧘' : entry.entry_type === 'journal' ? '✍️' : '🏋️';
              const typeLabel = entry.entry_type === 'meditation'
                ? `Meditation${entry.meditation_id ? ` — ${entry.meditation_id}` : ''}`
                : entry.entry_type === 'journal'
                ? 'Journal Entry'
                : `Training${entry.exercise_id ? ` — ${entry.exercise_id}` : ''}`;

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.3) }}
                  className="bg-card rounded-xl p-4 shadow-soft border border-border cursor-pointer hover:border-primary/30 transition-colors"
                  onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg flex-shrink-0">{typeIcon}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{typeLabel}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {format(parseISO(entry.created_at), 'MMM d, yyyy · h:mm a')}
                        </p>
                        {/* Preview of text when collapsed */}
                        {expandedId !== entry.id && entry.journal_text && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{entry.journal_text}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {entry.mood_after && (
                        <span className="text-lg" title={MOOD_MAP[entry.mood_after]?.label || entry.mood_after}>
                          {MOOD_MAP[entry.mood_after]?.emoji || '❓'}
                        </span>
                      )}
                      <span className="text-muted-foreground text-xs">{expandedId === entry.id ? '▲' : '▼'}</span>
                    </div>
                  </div>

                  <AnimatePresence>
                    {expandedId === entry.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 pt-3 border-t border-border space-y-2">
                          {entry.journal_text && (
                            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{entry.journal_text}</p>
                          )}
                          {entry.tags && entry.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {entry.tags.map(tag => (
                                <span key={tag} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-primary/10 text-primary border border-primary/20">
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                          {(entry.mood_before || entry.mood_after) && (
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              {entry.mood_before && (
                                <span>Before: {MOOD_MAP[entry.mood_before]?.emoji} {MOOD_MAP[entry.mood_before]?.label}</span>
                              )}
                              {entry.mood_before && entry.mood_after && <span>→</span>}
                              {entry.mood_after && (
                                <span>After: {MOOD_MAP[entry.mood_after]?.emoji} {MOOD_MAP[entry.mood_after]?.label}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

// ========== Standalone Journal Composer ==========
function JournalComposer({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) {
  const [title, setTitle] = useState('');
  const [journalText, setJournalText] = useState('');
  const [moodBefore, setMoodBefore] = useState('');
  const [moodAfter, setMoodAfter] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const canSave = journalText.trim().length >= 3 && journalText.trim().length <= MAX_JOURNAL_LENGTH;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Combine title + body for storage
      const fullText = title.trim()
        ? `${title.trim()}\n\n${journalText.trim()}`
        : journalText.trim();

      await (supabase.from('diary_entries') as any).insert({
        user_id: user.id,
        entry_type: 'journal',
        journal_text: fullText,
        mood_before: moodBefore || null,
        mood_after: moodAfter || null,
        tags: selectedTags.length > 0 ? selectedTags : null,
      });

      toast.success('Journal entry saved! 📝');
      onSave();
    } catch {
      toast.error('Failed to save entry');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <div className="bg-card rounded-2xl p-5 shadow-soft border border-primary/20 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-foreground flex items-center gap-2">
            ✍️ New Journal Entry
          </h3>
          <button onClick={onCancel} className="text-muted-foreground hover:text-foreground text-sm">✕</button>
        </div>

        {/* Title (optional) */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Title <span className="font-normal">(optional, max {MAX_TITLE_LENGTH} chars)</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value.slice(0, MAX_TITLE_LENGTH))}
            placeholder="Give your entry a title..."
            className="w-full px-4 py-2.5 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
          />
          <p className="text-right text-[10px] text-muted-foreground mt-1">{title.length}/{MAX_TITLE_LENGTH}</p>
        </div>

        {/* Journal body (required) */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            Your thoughts <span className="text-destructive">*</span> <span className="font-normal">(3–{MAX_JOURNAL_LENGTH} chars)</span>
          </label>
          <textarea
            value={journalText}
            onChange={e => setJournalText(e.target.value.slice(0, MAX_JOURNAL_LENGTH))}
            placeholder="What's on your mind? Reflect on your day, your progress, or anything you'd like to capture..."
            rows={5}
            className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm resize-none"
          />
          <p className={`text-right text-[10px] mt-1 ${journalText.length > MAX_JOURNAL_LENGTH * 0.9 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {journalText.length}/{MAX_JOURNAL_LENGTH}
          </p>
        </div>

        {/* Mood selectors (optional) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">How are you feeling now? <span className="font-normal">(optional)</span></label>
            <div className="flex gap-1.5">
              {MOODS.map(m => (
                <button key={m.id} onClick={() => setMoodBefore(m.id === moodBefore ? '' : m.id)}
                  className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg transition-all border text-center ${
                    moodBefore === m.id
                      ? 'gradient-warm text-primary-foreground border-transparent shadow-warm'
                      : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                  }`}>
                  <span className="text-base">{m.emoji}</span>
                  <span className="text-[9px] font-medium">{m.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">After writing? <span className="font-normal">(optional)</span></label>
            <div className="flex gap-1.5">
              {MOODS.map(m => (
                <button key={m.id} onClick={() => setMoodAfter(m.id === moodAfter ? '' : m.id)}
                  className={`flex flex-col items-center gap-0.5 p-1.5 rounded-lg transition-all border text-center ${
                    moodAfter === m.id
                      ? 'gradient-warm text-primary-foreground border-transparent shadow-warm'
                      : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                  }`}>
                  <span className="text-base">{m.emoji}</span>
                  <span className="text-[9px] font-medium">{m.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tags (optional) */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Tags <span className="font-normal">(optional)</span></label>
          <div className="flex flex-wrap gap-2">
            {TAGS.map(tag => (
              <button key={tag} onClick={() => toggleTag(tag)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${
                  selectedTags.includes(tag)
                    ? 'bg-primary/10 text-primary border-primary/30'
                    : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                }`}>
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <button onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground text-sm font-medium hover:bg-accent transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} disabled={!canSave || saving}
            className="flex-1 py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity disabled:opacity-50">
            {saving ? 'Saving...' : '💾 Save Entry'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function MoodTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const v = payload[0]?.value;
  const mood = MOODS.find(m => m.value === Math.round(v));
  return (
    <div className="bg-popover border border-border rounded-lg p-3 shadow-md text-sm">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      <p className="text-xs text-muted-foreground">
        Mood: {mood?.emoji} {mood?.label || `${v}/5`}
      </p>
      {payload[0]?.payload?.entries > 0 && (
        <p className="text-xs text-muted-foreground">{payload[0].payload.entries} entries</p>
      )}
    </div>
  );
}
