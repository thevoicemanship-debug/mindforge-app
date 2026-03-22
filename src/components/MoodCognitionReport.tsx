import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, LineChart, Line,
} from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { CognitiveArea, COGNITIVE_AREA_INFO } from '@/lib/types';
import { format, parseISO, differenceInHours } from 'date-fns';

interface EmotionCheckin {
  emotion: string;
  intensity: number;
  context: string | null;
  created_at: string;
}

interface ExerciseResult {
  score: number;
  accuracy: number;
  cognitive_area: string;
  created_at: string;
}

const EMOTION_LABELS: Record<string, { emoji: string; label: string; valence: number }> = {
  stressed: { emoji: '😰', label: 'Stressed', valence: -2 },
  anxious: { emoji: '😟', label: 'Anxious', valence: -2 },
  sad: { emoji: '😢', label: 'Sad', valence: -2 },
  angry: { emoji: '😠', label: 'Angry', valence: -3 },
  confused: { emoji: '😕', label: 'Confused', valence: -1 },
  agitated: { emoji: '😤', label: 'Agitated', valence: -2 },
  desperate: { emoji: '😩', label: 'Desperate', valence: -3 },
  calm: { emoji: '😌', label: 'Calm', valence: 2 },
  happy: { emoji: '😊', label: 'Happy', valence: 3 },
  energized: { emoji: '⚡', label: 'Energized', valence: 2 },
};

export default function MoodCognitionReport() {
  const [checkins, setCheckins] = useState<EmotionCheckin[]>([]);
  const [results, setResults] = useState<ExerciseResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const [checkinsRes, resultsRes] = await Promise.all([
      supabase.from('emotion_checkins').select('emotion, intensity, context, created_at')
        .eq('user_id', user.id).order('created_at', { ascending: true }),
      supabase.from('exercise_results').select('score, accuracy, cognitive_area, created_at')
        .eq('user_id', user.id).order('created_at', { ascending: true }),
    ]);

    if (checkinsRes.data) setCheckins(checkinsRes.data);
    if (resultsRes.data) setResults(resultsRes.data);
    setLoading(false);
  }

  // Correlate: for each checkin, find exercises done within 2 hours after
  const correlationData = useMemo(() => {
    return checkins.map(c => {
      const checkinTime = parseISO(c.created_at);
      const nearbyResults = results.filter(r => {
        const resultTime = parseISO(r.created_at);
        const hoursDiff = differenceInHours(resultTime, checkinTime);
        return hoursDiff >= 0 && hoursDiff <= 2;
      });

      if (nearbyResults.length === 0) return null;

      const avgScore = Math.round(nearbyResults.reduce((s, r) => s + r.score, 0) / nearbyResults.length);
      const avgAcc = Math.round(nearbyResults.reduce((s, r) => s + r.accuracy, 0) / nearbyResults.length);
      const valence = EMOTION_LABELS[c.emotion]?.valence || 0;

      return {
        emotion: c.emotion,
        emoji: EMOTION_LABELS[c.emotion]?.emoji || '❓',
        label: EMOTION_LABELS[c.emotion]?.label || c.emotion,
        intensity: c.intensity,
        valence,
        avgScore,
        avgAccuracy: avgAcc,
        context: c.context,
        date: format(checkinTime, 'MMM d'),
        sessions: nearbyResults.length,
      };
    }).filter(Boolean) as any[];
  }, [checkins, results]);

  // Aggregate: average score per emotion
  const emotionAvgData = useMemo(() => {
    const map: Record<string, { totalScore: number; totalAcc: number; count: number }> = {};
    for (const d of correlationData) {
      if (!map[d.emotion]) map[d.emotion] = { totalScore: 0, totalAcc: 0, count: 0 };
      map[d.emotion].totalScore += d.avgScore;
      map[d.emotion].totalAcc += d.avgAccuracy;
      map[d.emotion].count += 1;
    }
    return Object.entries(map).map(([emotion, v]) => ({
      emotion,
      label: `${EMOTION_LABELS[emotion]?.emoji || ''} ${EMOTION_LABELS[emotion]?.label || emotion}`,
      avgScore: Math.round(v.totalScore / v.count),
      avgAccuracy: Math.round(v.totalAcc / v.count),
      count: v.count,
      valence: EMOTION_LABELS[emotion]?.valence || 0,
    })).sort((a, b) => a.valence - b.valence);
  }, [correlationData]);

  // Mood timeline
  const moodTimeline = useMemo(() => {
    return checkins.slice(-20).map(c => ({
      date: format(parseISO(c.created_at), 'MMM d'),
      intensity: c.intensity,
      valence: EMOTION_LABELS[c.emotion]?.valence || 0,
      mood: (EMOTION_LABELS[c.emotion]?.valence || 0) * (c.intensity / 10) * 10 + 50, // normalize to 0-100
      emotion: EMOTION_LABELS[c.emotion]?.label || c.emotion,
    }));
  }, [checkins]);

  if (loading) {
    return (
      <div className="bg-card rounded-2xl p-8 shadow-soft border border-border text-center">
        <div className="text-2xl animate-pulse">🧘</div>
        <p className="text-sm text-muted-foreground mt-2">Loading mood data...</p>
      </div>
    );
  }

  if (checkins.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="bg-card rounded-2xl p-6 shadow-soft border border-border text-center">
        <span className="text-4xl block mb-3">🧘</span>
        <h3 className="font-display text-base font-bold text-foreground mb-1">No Mood Data Yet</h3>
        <p className="text-sm text-muted-foreground">
          Use the MindCheck tab to log your emotions and see how they affect your cognitive performance.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="bg-card rounded-2xl p-5 shadow-soft border border-border">
        <h3 className="font-display text-base font-bold text-foreground mb-1">🧘 Mood–Cognition Correlation</h3>
        <p className="text-xs text-muted-foreground mb-4">
          How your emotional state affects cognitive performance (exercises done within 2 hours of check-in)
        </p>

        {correlationData.length > 0 ? (
          <>
            {/* Bar chart: avg score per emotion */}
            <div className="h-64 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={emotionAvgData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis type="category" dataKey="label" width={100} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip content={<MoodTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="avgScore" fill="hsl(30, 80%, 55%)" name="Avg Score" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="avgAccuracy" fill="hsl(145, 25%, 60%)" name="Avg Accuracy" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Scatter: intensity vs score */}
            <h4 className="text-sm font-bold text-foreground mb-2">Intensity vs Performance</h4>
            <div className="h-56 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="intensity" name="Intensity" domain={[0, 10]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} label={{ value: 'Emotion Intensity', position: 'bottom', fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis dataKey="avgScore" name="Score" domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} label={{ value: 'Score %', angle: -90, position: 'left', fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip content={<ScatterTooltip />} />
                  <Scatter data={correlationData} fill="hsl(30, 80%, 55%)" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>

            {/* Key insights */}
            <MoodInsights data={emotionAvgData} correlationData={correlationData} />
          </>
        ) : (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">
              📊 No correlation data yet. Log a mood in MindCheck, then complete an exercise within 2 hours to see patterns.
            </p>
          </div>
        )}
      </div>

      {/* Mood timeline */}
      {moodTimeline.length >= 3 && (
        <div className="bg-card rounded-2xl p-5 shadow-soft border border-border">
          <h3 className="font-display text-base font-bold text-foreground mb-1">📈 Mood Timeline</h3>
          <p className="text-xs text-muted-foreground mb-4">Your mood score over time (50 = neutral, higher = positive)</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moodTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip content={<TimelineTooltip />} />
                <Line type="monotone" dataKey="mood" stroke="hsl(260, 40%, 65%)" strokeWidth={2} dot={{ r: 3 }} name="Mood Score" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function MoodTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="bg-popover border border-border rounded-lg p-3 shadow-md text-sm">
      <p className="font-semibold text-foreground">{d?.label}</p>
      <p className="text-xs text-muted-foreground">{d?.count} correlated session(s)</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-xs" style={{ color: p.color }}>{p.name}: <strong>{p.value}%</strong></p>
      ))}
    </div>
  );
}

function ScatterTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="bg-popover border border-border rounded-lg p-3 shadow-md text-sm">
      <p className="font-semibold text-foreground">{d?.emoji} {d?.label}</p>
      <p className="text-xs text-muted-foreground">Intensity: {d?.intensity}/10</p>
      <p className="text-xs text-muted-foreground">Score: {d?.avgScore}%</p>
      <p className="text-xs text-muted-foreground">{d?.date}</p>
    </div>
  );
}

function TimelineTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="bg-popover border border-border rounded-lg p-3 shadow-md text-sm">
      <p className="font-semibold text-foreground">{d?.emotion}</p>
      <p className="text-xs text-muted-foreground">Mood Score: {d?.mood}</p>
      <p className="text-xs text-muted-foreground">Intensity: {d?.intensity}/10</p>
    </div>
  );
}

function MoodInsights({ data, correlationData }: { data: any[]; correlationData: any[] }) {
  const insights: { icon: string; text: string; type: 'positive' | 'negative' | 'neutral' }[] = [];

  // Best performing mood
  const best = [...data].sort((a, b) => b.avgScore - a.avgScore)[0];
  const worst = [...data].sort((a, b) => a.avgScore - b.avgScore)[0];

  if (best && worst && best.emotion !== worst.emotion) {
    insights.push({
      icon: '🏆',
      text: `You perform best when feeling ${best.label.trim()} (avg ${best.avgScore}%) and worst when ${worst.label.trim()} (avg ${worst.avgScore}%).`,
      type: 'positive',
    });
  }

  // High intensity correlation
  const highIntensity = correlationData.filter(d => d.intensity >= 7);
  const lowIntensity = correlationData.filter(d => d.intensity <= 3);
  if (highIntensity.length >= 2 && lowIntensity.length >= 2) {
    const highAvg = Math.round(highIntensity.reduce((s: number, d: any) => s + d.avgScore, 0) / highIntensity.length);
    const lowAvg = Math.round(lowIntensity.reduce((s: number, d: any) => s + d.avgScore, 0) / lowIntensity.length);
    if (Math.abs(highAvg - lowAvg) > 10) {
      insights.push({
        icon: highAvg > lowAvg ? '⚡' : '🧘',
        text: highAvg > lowAvg
          ? `High emotional intensity correlates with better scores (${highAvg}% vs ${lowAvg}%). You thrive under pressure!`
          : `Lower emotional intensity correlates with better scores (${lowAvg}% vs ${highAvg}%). You perform best when calm.`,
        type: 'neutral',
      });
    }
  }

  // Negative emotions impact
  const negativeData = data.filter(d => d.valence < 0);
  const positiveData = data.filter(d => d.valence > 0);
  if (negativeData.length > 0 && positiveData.length > 0) {
    const negAvg = Math.round(negativeData.reduce((s: number, d: any) => s + d.avgScore, 0) / negativeData.length);
    const posAvg = Math.round(positiveData.reduce((s: number, d: any) => s + d.avgScore, 0) / positiveData.length);
    const diff = posAvg - negAvg;
    if (diff > 5) {
      insights.push({
        icon: '💡',
        text: `Positive emotions boost your scores by ~${diff} points on average. Consider a quick mood exercise before training.`,
        type: 'positive',
      });
    }
  }

  if (insights.length === 0) return null;

  return (
    <div className="mt-4 space-y-2">
      <h4 className="text-sm font-bold text-foreground">🔍 Key Patterns</h4>
      {insights.map((ins, i) => (
        <div key={i} className={`flex items-start gap-2 p-3 rounded-xl text-sm ${
          ins.type === 'positive' ? 'bg-secondary/10' : ins.type === 'negative' ? 'bg-destructive/10' : 'bg-muted/50'
        }`}>
          <span>{ins.icon}</span>
          <span className="text-foreground">{ins.text}</span>
        </div>
      ))}
    </div>
  );
}
