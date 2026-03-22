import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Legend, Area, AreaChart,
} from 'recharts';
import { ExerciseResult, CognitiveArea, COGNITIVE_AREA_INFO } from '@/lib/types';
import { loadState } from '@/lib/store';
import { EXERCISES } from '@/lib/exercises';
import { format, subDays, startOfDay, startOfWeek, startOfMonth, isAfter, parseISO } from 'date-fns';
import MoodCognitionReport from '@/components/MoodCognitionReport';
import { supabase } from '@/integrations/supabase/client';

type TimeRange = 'sessions' | 'daily' | 'weekly' | 'monthly';

const AREA_COLORS: Record<CognitiveArea, string> = {
  memory: 'hsl(260, 40%, 65%)',
  attention: 'hsl(10, 70%, 60%)',
  logic: 'hsl(145, 25%, 60%)',
  speed: 'hsl(200, 60%, 55%)',
  flexibility: 'hsl(38, 90%, 62%)',
  language: 'hsl(30, 80%, 55%)',
  creativity: 'hsl(320, 70%, 60%)',
};

// Goal-to-area mapping (mirrors GoalCurriculum GOALS)
const GOAL_AREAS: Record<string, { title: string; areas: CognitiveArea[]; exercises: string[] }> = {
  'stay-calm': { title: 'Become Unshakeable Under Pressure', areas: ['attention', 'flexibility'], exercises: ['stroop', 'task-switch'] },
  'perseverance': { title: 'Build Iron-Clad Perseverance', areas: ['memory', 'attention'], exercises: ['n-back', 'stroop'] },
  'quick-decisions': { title: 'Think Fast, Decide Faster', areas: ['speed', 'flexibility'], exercises: ['reaction-speed', 'task-switch'] },
  'logical-decisions': { title: 'Master Rational Decision-Making', areas: ['logic', 'attention'], exercises: ['pattern-sequence', 'stroop'] },
  'unbiased': { title: 'Break Free from Bias', areas: ['flexibility', 'logic'], exercises: ['task-switch', 'pattern-sequence'] },
  'uplift-mood': { title: 'Uplift Your Mood on Demand', areas: ['language', 'memory'], exercises: ['word-fluency', 'n-back'] },
  'positive-outlook': { title: 'Stay Positive All Day Long', areas: ['attention', 'language'], exercises: ['stroop', 'word-fluency'] },
};

export default function ProgressReports() {
  const [range, setRange] = useState<TimeRange>('sessions');
  const [selectedArea, setSelectedArea] = useState<CognitiveArea | 'all'>('all');
  const [exporting, setExporting] = useState<'image' | 'pdf' | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const state = loadState();
  const results = state.results;
  const meditationCompletions = state.meditationCompletions || [];

  // Load meditation sessions from DB
  const [meditationSessions, setMeditationSessions] = useState<{ date: string; duration: number; type: string; meditation_id: string }[]>([]);
  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('meditation_sessions')
        .select('created_at, duration_seconds, session_type, meditation_id')
        .eq('user_id', user.id)
        .eq('completed', true)
        .order('created_at', { ascending: true });
      if (data) {
        setMeditationSessions(data.map(d => ({
          date: d.created_at,
          duration: d.duration_seconds,
          type: d.session_type,
          meditation_id: d.meditation_id,
        })));
      }
    })();
  }, []);

  const captureReport = useCallback(async () => {
    if (!reportRef.current) return null;
    return html2canvas(reportRef.current, {
      backgroundColor: '#1a1a2e',
      scale: 2,
      useCORS: true,
      logging: false,
    });
  }, []);

  const exportAsImage = useCallback(async () => {
    setExporting('image');
    try {
      const canvas = await captureReport();
      if (!canvas) return;
      const link = document.createElement('a');
      link.download = `mindforge-progress-${format(new Date(), 'yyyy-MM-dd')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error('Export failed:', e);
    } finally {
      setExporting(null);
    }
  }, [captureReport]);

  const exportAsPDF = useCallback(async () => {
    setExporting('pdf');
    try {
      const canvas = await captureReport();
      if (!canvas) return;
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const pdfWidth = 210; // A4 mm
      const pdfHeight = (imgHeight * pdfWidth) / imgWidth;
      const pdf = new jsPDF('p', 'mm', 'a4');
      let y = 0;
      const pageHeight = 297;
      while (y < pdfHeight) {
        if (y > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, -y, pdfWidth, pdfHeight);
        y += pageHeight;
      }
      pdf.save(`mindforge-progress-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    } catch (e) {
      console.error('PDF export failed:', e);
    } finally {
      setExporting(null);
    }
  }, [captureReport]);

  const sessionData = useMemo(() => {
    const filtered = selectedArea === 'all' ? results : results.filter(r => r.cognitiveArea === selectedArea);
    return filtered.slice(-30).map((r, i) => ({
      name: `#${i + 1}`,
      score: r.score,
      accuracy: r.accuracy,
      area: r.cognitiveArea,
      level: r.difficultyLevel || 1,
      date: format(parseISO(r.date), 'MMM d, HH:mm'),
    }));
  }, [results, selectedArea]);

  const dailyData = useMemo(() => {
    const days = 14;
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = startOfDay(subDays(new Date(), i));
      const nextDay = startOfDay(subDays(new Date(), i - 1));
      const dayResults = results.filter(r => {
        const d = parseISO(r.date);
        return isAfter(d, day) && !isAfter(d, nextDay);
      });
      const filtered = selectedArea === 'all' ? dayResults : dayResults.filter(r => r.cognitiveArea === selectedArea);
      if (filtered.length > 0) {
        const avgScore = Math.round(filtered.reduce((s, r) => s + r.score, 0) / filtered.length);
        const avgAcc = Math.round(filtered.reduce((s, r) => s + r.accuracy, 0) / filtered.length);
        data.push({ name: format(day, 'MMM d'), score: avgScore, accuracy: avgAcc, sessions: filtered.length });
      } else {
        data.push({ name: format(day, 'MMM d'), score: null, accuracy: null, sessions: 0 });
      }
    }
    return data;
  }, [results, selectedArea]);

  const weeklyData = useMemo(() => {
    const weeks = 8;
    const data = [];
    for (let i = weeks - 1; i >= 0; i--) {
      const weekStart = startOfWeek(subDays(new Date(), i * 7));
      const weekEnd = startOfWeek(subDays(new Date(), (i - 1) * 7));
      const weekResults = results.filter(r => {
        const d = parseISO(r.date);
        return isAfter(d, weekStart) && !isAfter(d, weekEnd);
      });
      const filtered = selectedArea === 'all' ? weekResults : weekResults.filter(r => r.cognitiveArea === selectedArea);
      if (filtered.length > 0) {
        const avgScore = Math.round(filtered.reduce((s, r) => s + r.score, 0) / filtered.length);
        const avgAcc = Math.round(filtered.reduce((s, r) => s + r.accuracy, 0) / filtered.length);
        data.push({ name: `W${format(weekStart, 'MMM d')}`, score: avgScore, accuracy: avgAcc, sessions: filtered.length });
      } else {
        data.push({ name: `W${format(weekStart, 'MMM d')}`, score: null, accuracy: null, sessions: 0 });
      }
    }
    return data;
  }, [results, selectedArea]);

  const monthlyData = useMemo(() => {
    const months = 6;
    const data = [];
    for (let i = months - 1; i >= 0; i--) {
      const monthStart = startOfMonth(subDays(new Date(), i * 30));
      const monthEnd = startOfMonth(subDays(new Date(), (i - 1) * 30));
      const monthResults = results.filter(r => {
        const d = parseISO(r.date);
        return isAfter(d, monthStart) && !isAfter(d, monthEnd);
      });
      const filtered = selectedArea === 'all' ? monthResults : monthResults.filter(r => r.cognitiveArea === selectedArea);
      if (filtered.length > 0) {
        const avgScore = Math.round(filtered.reduce((s, r) => s + r.score, 0) / filtered.length);
        data.push({ name: format(monthStart, 'MMM yyyy'), score: avgScore, sessions: filtered.length });
      } else {
        data.push({ name: format(monthStart, 'MMM yyyy'), score: null, sessions: 0 });
      }
    }
    return data;
  }, [results, selectedArea]);

  const radarData = useMemo(() => {
    const areas: CognitiveArea[] = ['memory', 'attention', 'logic', 'speed', 'flexibility', 'language'];
    return areas.map(area => ({
      area: COGNITIVE_AREA_INFO[area].label,
      score: state.scores[area]?.score || 0,
      fullMark: 100,
    }));
  }, [state.scores]);

  const chartData = range === 'sessions' ? sessionData : range === 'daily' ? dailyData : range === 'weekly' ? weeklyData : monthlyData;

  if (results.length === 0 && meditationSessions.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-8 shadow-soft border border-border text-center">
        <span className="text-5xl mb-4 block">📊</span>
        <h3 className="font-display text-xl font-bold text-foreground mb-2">No Data Yet</h3>
        <p className="text-sm text-muted-foreground">Complete some exercises or meditations to see your progress reports here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-xl font-bold text-foreground">📊 Progress Reports</h2>
          <div className="flex gap-1.5">
            <button
              onClick={exportAsImage}
              disabled={!!exporting}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors disabled:opacity-50 flex items-center gap-1"
            >
              {exporting === 'image' ? '⏳' : '🖼️'} Image
            </button>
            <button
              onClick={exportAsPDF}
              disabled={!!exporting}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors disabled:opacity-50 flex items-center gap-1"
            >
              {exporting === 'pdf' ? '⏳' : '📄'} PDF
            </button>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {([
            { id: 'sessions' as TimeRange, label: 'Sessions' },
            { id: 'daily' as TimeRange, label: 'Daily' },
            { id: 'weekly' as TimeRange, label: 'Weekly' },
            { id: 'monthly' as TimeRange, label: 'Monthly' },
          ]).map(t => (
            <button key={t.id} onClick={() => setRange(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                range === t.id ? 'gradient-warm text-primary-foreground shadow-warm' : 'bg-muted text-muted-foreground hover:bg-accent'
              }`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={reportRef} className="space-y-6">
      {/* Area filter */}
      <div className="flex gap-1.5 flex-wrap">
        <button onClick={() => setSelectedArea('all')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
            selectedArea === 'all' ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-accent'
          }`}>
          All Areas
        </button>
        {(['memory', 'attention', 'logic', 'speed', 'flexibility', 'language'] as CognitiveArea[]).map(area => (
          <button key={area} onClick={() => setSelectedArea(area)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              selectedArea === area ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-accent'
            }`}>
            {COGNITIVE_AREA_INFO[area].icon} {COGNITIVE_AREA_INFO[area].label}
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <SummaryCard label="Training Sessions" value={results.length} icon="🎮" />
        <SummaryCard label="Meditations" value={meditationSessions.length} icon="🧘" />
        <SummaryCard label="Avg Score" value={results.length > 0 ? `${Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)}%` : '—'} icon="📈" />
        <SummaryCard label="Best Score" value={results.length > 0 ? `${Math.max(...results.map(r => r.score))}%` : '—'} icon="🏆" />
        <SummaryCard label="Meditation Mins" value={Math.round(meditationSessions.reduce((s, m) => s + m.duration, 0) / 60)} icon="⏱️" />
      </div>

      {/* Main chart with legend */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl p-5 shadow-soft border border-border">
        <h3 className="font-display text-base font-bold text-foreground mb-4">
          {range === 'sessions' ? 'Score & Accuracy per Session' :
           range === 'daily' ? 'Daily Average Performance' :
           range === 'weekly' ? 'Weekly Average Performance' : 'Monthly Average Performance'}
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            {range === 'sessions' ? (
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(30, 80%, 55%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(30, 80%, 55%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(145, 25%, 60%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(145, 25%, 60%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" />
                <Area type="monotone" dataKey="score" stroke="hsl(30, 80%, 55%)" fill="url(#scoreGrad)" strokeWidth={2} name="Score (%)" connectNulls />
                <Area type="monotone" dataKey="accuracy" stroke="hsl(145, 25%, 60%)" fill="url(#accGrad)" strokeWidth={2} name="Accuracy (%)" connectNulls />
              </AreaChart>
            ) : (
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="square" />
                <Bar dataKey="score" fill="hsl(30, 80%, 55%)" radius={[4, 4, 0, 0]} name="Avg Score (%)" />
                {range !== 'monthly' && (
                  <Bar dataKey="accuracy" fill="hsl(145, 25%, 60%)" radius={[4, 4, 0, 0]} name="Avg Accuracy (%)" />
                )}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Radar + Trend side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-2xl p-5 shadow-soft border border-border">
          <h3 className="font-display text-base font-bold text-foreground mb-4">🧠 Cognitive Profile</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="area" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} />
                <Radar name="Your Score" dataKey="score" stroke="hsl(30, 80%, 55%)" fill="hsl(30, 80%, 55%)" fillOpacity={0.25} strokeWidth={2} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card rounded-2xl p-5 shadow-soft border border-border">
          <h3 className="font-display text-base font-bold text-foreground mb-4">📈 Area Trends (Last 10 Sessions)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="idx" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} iconType="line" />
                {(['memory', 'attention', 'logic', 'speed', 'flexibility', 'language'] as CognitiveArea[]).map(area => {
                  const areaResults = results.filter(r => r.cognitiveArea === area).slice(-10);
                  if (areaResults.length < 2) return null;
                  const data = areaResults.map((r, i) => ({ idx: i + 1, [area]: r.score }));
                  return (
                    <Line key={area} data={data} dataKey={area} stroke={AREA_COLORS[area]}
                      strokeWidth={2} dot={false} name={COGNITIVE_AREA_INFO[area].label} connectNulls />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Training Plan */}
      <TrainingPlan scores={state.scores} results={results} />

      {/* Improvement insights */}
      <ImprovementInsights results={results} scores={state.scores} />

      {/* Mood-Cognition Correlation */}
      <MoodCognitionReport />
      </div>
    </div>
  );
}

function SummaryCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      className="bg-card rounded-xl p-4 shadow-soft border border-border text-center">
      <span className="text-2xl">{icon}</span>
      <div className="text-xl font-bold text-foreground mt-1">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </motion.div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-lg p-3 shadow-md text-sm">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-xs" style={{ color: p.color }}>
          {p.name}: <strong>{p.value !== null ? `${p.value}%` : '—'}</strong>
        </p>
      ))}
    </div>
  );
}

// ========== TRAINING PLAN ==========
interface TrainingRec {
  area: CognitiveArea;
  score: number;
  level: 'weak' | 'developing' | 'good' | 'strong';
  exerciseName: string;
  exerciseId: string;
  sessionsPerWeek: number;
  minutesPerSession: number;
  weeksToGood: number;
  priority: number;
}

function getLevel(score: number): 'weak' | 'developing' | 'good' | 'strong' {
  if (score < 30) return 'weak';
  if (score < 60) return 'developing';
  if (score < 80) return 'good';
  return 'strong';
}

function getTrainingRec(area: CognitiveArea, score: number): TrainingRec {
  const level = getLevel(score);
  const exercise = EXERCISES.find(e => e.cognitiveArea === area);
  const sessionsPerWeek = level === 'weak' ? 5 : level === 'developing' ? 4 : level === 'good' ? 3 : 2;
  const minutesPerSession = level === 'weak' ? 15 : level === 'developing' ? 12 : 10;
  const gap = Math.max(0, 75 - score);
  const weeksToGood = Math.max(1, Math.ceil(gap / 8));
  const priority = 100 - score;
  return {
    area, score, level,
    exerciseName: exercise?.name || area,
    exerciseId: exercise?.id || area,
    sessionsPerWeek, minutesPerSession, weeksToGood, priority,
  };
}

function TrainingPlan({ scores, results }: { scores: Record<CognitiveArea, any>; results: ExerciseResult[] }) {
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const areas: CognitiveArea[] = ['memory', 'attention', 'logic', 'speed', 'flexibility', 'language'];

  const allRecs = useMemo(() => {
    return areas
      .map(a => getTrainingRec(a, scores[a]?.score || 0))
      .sort((a, b) => b.priority - a.priority);
  }, [scores]);

  const goalKeys = Object.keys(GOAL_AREAS);
  const activeGoal = selectedGoal ? GOAL_AREAS[selectedGoal] : null;

  const filteredRecs = activeGoal
    ? allRecs.filter(r => activeGoal.areas.includes(r.area))
    : allRecs;

  const levelColor = (l: string) => {
    switch (l) {
      case 'weak': return 'text-destructive';
      case 'developing': return 'text-primary';
      case 'good': return 'text-secondary-foreground';
      case 'strong': return 'text-accent-foreground';
      default: return 'text-muted-foreground';
    }
  };

  const levelBg = (l: string) => {
    switch (l) {
      case 'weak': return 'bg-destructive/10';
      case 'developing': return 'bg-primary/10';
      case 'good': return 'bg-secondary/20';
      case 'strong': return 'bg-accent/20';
      default: return 'bg-muted';
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl p-5 shadow-soft border border-border">
      <h3 className="font-display text-base font-bold text-foreground mb-1">🎯 Personalized Training Plan</h3>
      <p className="text-xs text-muted-foreground mb-4">Recommendations based on your current scores. Select a goal for targeted guidance.</p>

      {/* Goal selector */}
      <div className="flex gap-1.5 flex-wrap mb-5">
        <button onClick={() => setSelectedGoal(null)}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
            !selectedGoal ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-accent'
          }`}>
          All Areas
        </button>
        {goalKeys.map(gk => (
          <button key={gk} onClick={() => setSelectedGoal(gk === selectedGoal ? null : gk)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
              selectedGoal === gk ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-accent'
            }`}>
            {GOAL_AREAS[gk].title.slice(0, 25)}…
          </button>
        ))}
      </div>

      {activeGoal && (
        <div className="bg-muted/50 rounded-xl p-4 mb-5 border border-border">
          <p className="text-sm font-semibold text-foreground mb-1">🎯 Goal: {activeGoal.title}</p>
          <p className="text-xs text-muted-foreground">
            Focus on <strong>{activeGoal.areas.map(a => COGNITIVE_AREA_INFO[a].label).join(' & ')}</strong> to achieve this goal.
          </p>
        </div>
      )}

      {/* Recommendations table */}
      <div className="space-y-3">
        {filteredRecs.map(rec => (
          <div key={rec.area} className={`rounded-xl p-4 border border-border ${levelBg(rec.level)}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{COGNITIVE_AREA_INFO[rec.area].icon}</span>
                <span className="font-semibold text-sm text-foreground">{COGNITIVE_AREA_INFO[rec.area].label}</span>
                <span className={`text-xs font-bold uppercase ${levelColor(rec.level)}`}>{rec.level}</span>
              </div>
              <span className="text-sm font-bold text-foreground">{rec.score}/100</span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-muted mb-3">
              <div className="h-full rounded-full gradient-warm transition-all" style={{ width: `${rec.score}%` }} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="bg-background/60 rounded-lg p-2 text-center">
                <div className="font-bold text-foreground">{rec.exerciseName}</div>
                <div className="text-muted-foreground">Exercise</div>
              </div>
              <div className="bg-background/60 rounded-lg p-2 text-center">
                <div className="font-bold text-foreground">{rec.sessionsPerWeek}×/week</div>
                <div className="text-muted-foreground">Frequency</div>
              </div>
              <div className="bg-background/60 rounded-lg p-2 text-center">
                <div className="font-bold text-foreground">{rec.minutesPerSession} min</div>
                <div className="text-muted-foreground">Per Session</div>
              </div>
              <div className="bg-background/60 rounded-lg p-2 text-center">
                <div className="font-bold text-foreground">~{rec.weeksToGood} weeks</div>
                <div className="text-muted-foreground">To reach 75+</div>
              </div>
            </div>

            {rec.level === 'weak' && (
              <p className="text-xs text-muted-foreground mt-2 italic">
                ⚡ Priority: Start here! Consistent daily practice will yield visible gains within 2 weeks.
              </p>
            )}
            {rec.level === 'developing' && (
              <p className="text-xs text-muted-foreground mt-2 italic">
                📈 Good progress — increase difficulty level gradually to keep challenging yourself.
              </p>
            )}
            {rec.level === 'good' && (
              <p className="text-xs text-muted-foreground mt-2 italic">
                ✅ Solid foundation. Maintain with 3 sessions/week and try harder difficulty levels.
              </p>
            )}
            {rec.level === 'strong' && (
              <p className="text-xs text-muted-foreground mt-2 italic">
                🏆 Excellent! Maintain with occasional sessions. Focus effort on weaker areas.
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div className="mt-4 p-3 rounded-xl bg-muted/30 border border-border">
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          ⚠️ <strong>Disclaimer:</strong> Improvement timelines are estimates based on cognitive training research
          (Jaeggi et al., 2008; Ball et al., 2002; Klingberg et al., 2005). Actual results vary based on age, baseline
          ability, sleep quality, nutrition, stress levels, and consistency of practice. These projections assume regular
          practice at recommended frequency. Consult a healthcare professional for personalized cognitive health guidance.
        </p>
      </div>
    </motion.div>
  );
}

function ImprovementInsights({ results, scores }: { results: ExerciseResult[]; scores: Record<CognitiveArea, any> }) {
  const areas: CognitiveArea[] = ['memory', 'attention', 'logic', 'speed', 'flexibility', 'language'];

  const insights: { icon: string; text: string; type: 'positive' | 'neutral' | 'action' }[] = [];

  for (const area of areas) {
    const areaResults = results.filter(r => r.cognitiveArea === area);
    if (areaResults.length < 2) continue;
    const recent = areaResults.slice(-5);
    const older = areaResults.slice(-10, -5);
    if (older.length === 0) continue;
    const recentAvg = recent.reduce((s, r) => s + r.score, 0) / recent.length;
    const olderAvg = older.reduce((s, r) => s + r.score, 0) / older.length;
    const diff = Math.round(recentAvg - olderAvg);
    if (diff > 5) {
      insights.push({ icon: '🚀', text: `${COGNITIVE_AREA_INFO[area].label} improved by ${diff} points recently!`, type: 'positive' });
    } else if (diff < -5) {
      insights.push({ icon: '⚠️', text: `${COGNITIVE_AREA_INFO[area].label} dropped ${Math.abs(diff)} points — consider more practice.`, type: 'action' });
    }
  }

  const untestedAreas = areas.filter(a => !results.some(r => r.cognitiveArea === a));
  if (untestedAreas.length > 0) {
    insights.push({ icon: '🔍', text: `Haven't tried: ${untestedAreas.map(a => COGNITIVE_AREA_INFO[a].label).join(', ')}`, type: 'neutral' });
  }

  if (insights.length === 0) return null;

  return (
    <div className="bg-card rounded-2xl p-5 shadow-soft border border-border">
      <h3 className="font-display text-base font-bold text-foreground mb-3">💡 Insights</h3>
      <div className="space-y-2">
        {insights.map((ins, i) => (
          <div key={i} className={`flex items-start gap-2 p-3 rounded-xl text-sm ${
            ins.type === 'positive' ? 'bg-secondary/10' : ins.type === 'action' ? 'bg-accent/10' : 'bg-muted/50'
          }`}>
            <span>{ins.icon}</span>
            <span className="text-foreground">{ins.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
