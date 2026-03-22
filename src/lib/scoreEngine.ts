import { ExerciseResult, CognitiveArea } from './types';
import { loadState } from './store';

/**
 * MindForge Improvement Score Engine
 * 
 * Cumulative score is internal — never shown to users directly.
 * The Improvement Score (MFI) is what users see on the leaderboard.
 * 
 * Pareto Principle:
 * - First 10-20 sessions = baseline phase (low weight multiplier)
 * - Sessions 20-50 = growth phase (standard weight)
 * - Sessions 50+ = mastery phase (small gains get amplified)
 */

const BASELINE_THRESHOLD = 20;
const GROWTH_THRESHOLD = 50;

interface ScoreSnapshot {
  date: string;
  cumulativeScore: number;
  improvementScore: number;
  sessionCount: number;
  phase: 'baseline' | 'growth' | 'mastery';
}

function getPhase(sessionCount: number): 'baseline' | 'growth' | 'mastery' {
  if (sessionCount <= BASELINE_THRESHOLD) return 'baseline';
  if (sessionCount <= GROWTH_THRESHOLD) return 'growth';
  return 'mastery';
}

function getPhaseMultiplier(phase: 'baseline' | 'growth' | 'mastery'): number {
  switch (phase) {
    case 'baseline': return 0.5;
    case 'growth': return 1.0;
    case 'mastery': return 1.8;
  }
}

/** Calculate raw cumulative score (weighted average across all areas) */
export function calculateCumulativeScore(): number {
  const state = loadState();
  const areas: CognitiveArea[] = ['memory', 'attention', 'logic', 'speed', 'flexibility', 'language', 'creativity'];
  let totalWeighted = 0;
  let totalWeight = 0;

  for (const area of areas) {
    const score = state.scores[area]?.score || 0;
    const historyLen = state.scores[area]?.history?.length || 0;
    // Weight areas with more data higher
    const weight = Math.min(historyLen + 1, 10);
    totalWeighted += score * weight;
    totalWeight += weight;
  }

  return totalWeight > 0 ? Math.round(totalWeighted / totalWeight) : 0;
}

/** Calculate the MindForge Improvement Score */
export function calculateImprovementScore(): { daily: number; weekly: number; overall: number } {
  const state = loadState();
  const results = state.results;
  if (results.length === 0) return { daily: 0, weekly: 0, overall: 0 };

  const now = new Date();
  const todayStr = now.toDateString();
  const weekAgo = new Date(now.getTime() - 7 * 86400000);

  const todayResults = results.filter(r => new Date(r.date).toDateString() === todayStr);
  const weekResults = results.filter(r => new Date(r.date) >= weekAgo);
  const olderResults = results.filter(r => new Date(r.date) < weekAgo);

  const phase = getPhase(results.length);
  const multiplier = getPhaseMultiplier(phase);

  const dailyImprovement = computeImprovement(todayResults, results.slice(0, -todayResults.length || undefined), multiplier);
  const weeklyImprovement = computeImprovement(weekResults, olderResults, multiplier);

  // Overall improvement: compare last 10 sessions vs first 10
  const first10 = results.slice(0, Math.min(10, results.length));
  const last10 = results.slice(-Math.min(10, results.length));
  const overallImprovement = computeImprovement(last10, first10, multiplier);

  return {
    daily: Math.round(dailyImprovement * 10) / 10,
    weekly: Math.round(weeklyImprovement * 10) / 10,
    overall: Math.round(overallImprovement * 10) / 10,
  };
}

function computeImprovement(recent: ExerciseResult[], older: ExerciseResult[], multiplier: number): number {
  if (recent.length === 0 || older.length === 0) return 0;

  const recentAvg = recent.reduce((s, r) => s + r.score, 0) / recent.length;
  const olderAvg = older.reduce((s, r) => s + r.score, 0) / older.length;

  const rawDiff = recentAvg - olderAvg;
  return rawDiff * multiplier;
}

/** Get detailed snapshot for charts */
export function getScoreHistory(): ScoreSnapshot[] {
  const state = loadState();
  const results = state.results;
  if (results.length === 0) return [];

  const snapshots: ScoreSnapshot[] = [];
  let runningTotal = 0;

  for (let i = 0; i < results.length; i++) {
    runningTotal += results[i].score;
    const cumulative = Math.round(runningTotal / (i + 1));
    const phase = getPhase(i + 1);
    const multiplier = getPhaseMultiplier(phase);

    // Improvement vs baseline (first 5 sessions avg)
    const baselineEnd = Math.min(5, i);
    const baselineAvg = results.slice(0, baselineEnd + 1).reduce((s, r) => s + r.score, 0) / (baselineEnd + 1);
    const currentAvg = results.slice(Math.max(0, i - 4), i + 1).reduce((s, r) => s + r.score, 0) / Math.min(5, i + 1);
    const improvement = (currentAvg - baselineAvg) * multiplier;

    snapshots.push({
      date: results[i].date,
      cumulativeScore: cumulative,
      improvementScore: Math.round(improvement * 10) / 10,
      sessionCount: i + 1,
      phase,
    });
  }

  return snapshots;
}

/** Generate simulated leaderboard entries */
export function getLeaderboard(): Array<{
  rank: number;
  name: string;
  improvementScore: number;
  sessions: number;
  phase: string;
  isCurrentUser: boolean;
}> {
  const state = loadState();
  const userName = state.profile?.name || 'You';
  const userImprovement = calculateImprovementScore();

  // Simulated community members for context
  const simulated = [
    { name: 'NeuroNinja', improvementScore: 42.5, sessions: 87, phase: 'mastery' },
    { name: 'BrainStorm', improvementScore: 35.2, sessions: 64, phase: 'mastery' },
    { name: 'MindPilot', improvementScore: 28.8, sessions: 45, phase: 'growth' },
    { name: 'ThinkTank', improvementScore: 22.1, sessions: 38, phase: 'growth' },
    { name: 'CortexCrusher', improvementScore: 18.4, sessions: 31, phase: 'growth' },
    { name: 'SynapseSeeker', improvementScore: 14.7, sessions: 25, phase: 'growth' },
    { name: 'DendriteDancer', improvementScore: 9.3, sessions: 16, phase: 'baseline' },
    { name: 'NeuronNewbie', improvementScore: 4.1, sessions: 8, phase: 'baseline' },
  ];

  const all = [
    ...simulated.map(s => ({ ...s, isCurrentUser: false })),
    { name: userName, improvementScore: userImprovement.overall, sessions: state.results.length, phase: getPhase(state.results.length), isCurrentUser: true },
  ];

  all.sort((a, b) => b.improvementScore - a.improvementScore);

  return all.map((entry, i) => ({ ...entry, rank: i + 1, phase: typeof entry.phase === 'string' ? entry.phase : entry.phase }));
}
