import { UserProfile, CognitiveScore, ExerciseResult, Streak, Sticker, ExerciseFeedback, CognitiveArea, AgeGroup, DifficultyLevel, BrainDominance } from './types';

const STORAGE_KEY = 'mindforge_data';

interface AppState {
  profile: UserProfile | null;
  scores: Record<CognitiveArea, CognitiveScore>;
  results: ExerciseResult[];
  streak: Streak;
  stickers: Sticker[];
  feedback: ExerciseFeedback[];
  dislikedVariants: string[];
  difficultyLevels: DifficultyLevel[];
  meditationCompletions?: { meditationId: string; sessionType: string; date: string }[];
}

const DEFAULT_STICKERS: Sticker[] = [
  // Session milestones
  { id: 'first-session', name: 'First Steps', emoji: '🌱', description: 'Complete your first exercise', earned: false },
  { id: 'sessions-10', name: 'Getting Warmed Up', emoji: '🏃', description: 'Complete 10 sessions', earned: false },
  { id: 'sessions-50', name: 'Half Century', emoji: '🎪', description: 'Complete 50 sessions', earned: false },
  { id: 'sessions-100', name: 'Centurion', emoji: '🏛️', description: 'Complete 100 sessions', earned: false },
  // Streaks
  { id: 'streak-3', name: 'On Fire', emoji: '🔥', description: '3-day streak', earned: false },
  { id: 'streak-7', name: 'Unstoppable', emoji: '🌟', description: '7-day streak', earned: false },
  { id: 'streak-14', name: 'Two Weeks Strong', emoji: '💪', description: '14-day streak', earned: false },
  { id: 'streak-30', name: 'Legend', emoji: '👑', description: '30-day streak', earned: false },
  { id: 'streak-100', name: 'Immortal', emoji: '⚡', description: '100-day streak — you are unstoppable', earned: false },
  // Performance
  { id: 'perfect-score', name: 'Perfectionist', emoji: '💎', description: 'Score 100% on any exercise', earned: false },
  { id: 'all-areas', name: 'Well Rounded', emoji: '🧭', description: 'Try all cognitive areas', earned: false },
  { id: 'speed-demon', name: 'Speed Demon', emoji: '⚡', description: 'Score 90+ on speed exercises', earned: false },
  { id: 'memory-master', name: 'Memory Master', emoji: '🏆', description: 'Score 90+ on memory exercises', earned: false },
  { id: 'weekly-5', name: 'Dedicated', emoji: '📅', description: '5 sessions in one week', earned: false },
  { id: 'improver', name: 'Growth Mindset', emoji: '📈', description: 'Improve any area by 20 points', earned: false },
  // Brain & Quiz
  { id: 'brain-scanner', name: 'Brain Scanner', emoji: '🔬', description: 'Complete the brain dominance quiz', earned: false },
  // Difficulty
  { id: 'level-5', name: 'Rising Star', emoji: '🚀', description: 'Reach difficulty level 5', earned: false },
  { id: 'level-10', name: 'Superhuman', emoji: '🦸', description: 'Reach difficulty level 10', earned: false },
  // Meditation
  { id: 'first-meditation', name: 'Inner Peace', emoji: '🕉️', description: 'Complete your first meditation', earned: false },
  { id: 'meditation-5', name: 'Zen Apprentice', emoji: '🧘', description: 'Complete 5 meditations', earned: false },
  { id: 'meditation-20', name: 'Enlightened', emoji: '✨', description: 'Complete 20 meditations', earned: false },
  { id: 'deep-diver', name: 'Deep Diver', emoji: '🌊', description: 'Complete a 21-min Deep Dive', earned: false },
  { id: 'all-meditations', name: 'VBT Master', emoji: '🔮', description: 'Try all 10 meditation methods', earned: false },
  // Social & Meta
  { id: 'first-diary', name: 'Dear Diary', emoji: '📝', description: 'Write your first journal entry', earned: false },
  { id: 'night-owl', name: 'Night Owl', emoji: '🦉', description: 'Train after 10 PM', earned: false },
  { id: 'early-bird', name: 'Early Bird', emoji: '🐦', description: 'Train before 7 AM', earned: false },
  { id: 'weekend-warrior', name: 'Weekend Warrior', emoji: '🗡️', description: 'Train on both Saturday and Sunday', earned: false },
];

function getDefaultScores(): Record<CognitiveArea, CognitiveScore> {
  const areas: CognitiveArea[] = ['memory', 'attention', 'logic', 'speed', 'flexibility', 'language'];
  const scores = {} as Record<CognitiveArea, CognitiveScore>;
  for (const area of areas) {
    scores[area] = { area, score: 0, lastUpdated: '', history: [] };
  }
  return scores;
}

function getDefaultState(): AppState {
  return {
    profile: null,
    scores: getDefaultScores(),
    results: [],
    streak: { current: 0, longest: 0, lastActiveDate: '', weeklyCount: 0 },
    stickers: [...DEFAULT_STICKERS],
    feedback: [],
    dislikedVariants: [],
    difficultyLevels: [],
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const defaults = getDefaultState();
      return {
        ...defaults,
        ...parsed,
        stickers: mergeStickers(defaults.stickers, parsed.stickers || []),
      };
    }
  } catch {}
  return getDefaultState();
}

function mergeStickers(defaults: Sticker[], saved: Sticker[]): Sticker[] {
  const savedMap = new Map(saved.map(s => [s.id, s]));
  return defaults.map(d => savedMap.get(d.id) || d);
}

export function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getAgeGroup(age: number): AgeGroup {
  if (age < 13) return 'child';
  if (age < 18) return 'teen';
  if (age < 30) return 'young-adult';
  if (age < 60) return 'adult';
  return 'senior';
}

export function saveProfile(profile: UserProfile) {
  const state = loadState();
  state.profile = profile;
  saveState(state);
}

export function getDifficultyLevel(exerciseId: string): DifficultyLevel {
  const state = loadState();
  const found = state.difficultyLevels.find(d => d.exerciseId === exerciseId);
  return found || { exerciseId, level: 1, autoAdjust: true };
}

export function setDifficultyLevel(exerciseId: string, level: number, autoAdjust: boolean) {
  const state = loadState();
  const clamped = Math.max(1, Math.min(10, level));
  const idx = state.difficultyLevels.findIndex(d => d.exerciseId === exerciseId);
  if (idx >= 0) {
    state.difficultyLevels[idx] = { exerciseId, level: clamped, autoAdjust };
  } else {
    state.difficultyLevels.push({ exerciseId, level: clamped, autoAdjust });
  }
  // Check stickers
  if (clamped >= 5) {
    const s = state.stickers.find(st => st.id === 'level-5');
    if (s && !s.earned) { s.earned = true; s.earnedDate = new Date().toISOString(); }
  }
  if (clamped >= 10) {
    const s = state.stickers.find(st => st.id === 'level-10');
    if (s && !s.earned) { s.earned = true; s.earnedDate = new Date().toISOString(); }
  }
  saveState(state);
}

export function autoAdjustDifficulty(exerciseId: string, accuracy: number) {
  const dl = getDifficultyLevel(exerciseId);
  if (!dl.autoAdjust) return;
  let newLevel = dl.level;
  if (accuracy >= 85 && dl.level < 10) newLevel = dl.level + 1;
  else if (accuracy < 40 && dl.level > 1) newLevel = dl.level - 1;
  if (newLevel !== dl.level) {
    setDifficultyLevel(exerciseId, newLevel, true);
  }
}

export function saveBrainDominance(dominance: BrainDominance) {
  const state = loadState();
  if (state.profile) {
    state.profile.brainDominance = dominance;
    // Earn sticker
    const s = state.stickers.find(st => st.id === 'brain-scanner');
    if (s && !s.earned) { s.earned = true; s.earnedDate = new Date().toISOString(); }
  }
  saveState(state);
}

export function saveResult(result: ExerciseResult) {
  const state = loadState();
  state.results.push(result);

  const area = result.cognitiveArea;
  const areaResults = state.results.filter(r => r.cognitiveArea === area);
  const recentResults = areaResults.slice(-10);
  const avgScore = recentResults.reduce((sum, r) => sum + r.score, 0) / recentResults.length;

  state.scores[area] = {
    area,
    score: Math.round(avgScore),
    lastUpdated: result.date,
    history: [...(state.scores[area]?.history || []), { date: result.date, score: Math.round(avgScore) }],
  };

  // Update streak
  const today = new Date().toDateString();
  const lastActive = state.streak.lastActiveDate;
  if (lastActive !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (lastActive === yesterday) {
      state.streak.current += 1;
    } else if (lastActive !== today) {
      state.streak.current = 1;
    }
    state.streak.lastActiveDate = today;
    state.streak.longest = Math.max(state.streak.longest, state.streak.current);
    state.streak.weeklyCount += 1;
  }

  checkStickers(state);
  saveState(state);

  // Auto-adjust difficulty
  if (result.difficultyLevel !== undefined) {
    autoAdjustDifficulty(result.exerciseId, result.accuracy);
  }

  return state;
}

function checkStickers(state: AppState) {
  const stickers = state.stickers;
  const earn = (id: string) => {
    const s = stickers.find(st => st.id === id);
    if (s && !s.earned) { s.earned = true; s.earnedDate = new Date().toISOString(); }
  };

  const count = state.results.length;
  if (count >= 1) earn('first-session');
  if (count >= 10) earn('sessions-10');
  if (count >= 50) earn('sessions-50');
  if (count >= 100) earn('sessions-100');

  if (state.streak.current >= 3) earn('streak-3');
  if (state.streak.current >= 7) earn('streak-7');
  if (state.streak.current >= 14) earn('streak-14');
  if (state.streak.current >= 30) earn('streak-30');
  if (state.streak.current >= 100) earn('streak-100');
  if (state.results.some(r => r.score >= 100)) earn('perfect-score');
  if (state.streak.weeklyCount >= 5) earn('weekly-5');

  const areasPlayed = new Set(state.results.map(r => r.cognitiveArea));
  if (areasPlayed.size >= 4) earn('all-areas');

  if (state.results.filter(r => r.cognitiveArea === 'speed').some(r => r.score >= 90)) earn('speed-demon');
  if (state.results.filter(r => r.cognitiveArea === 'memory').some(r => r.score >= 90)) earn('memory-master');

  for (const area of Object.values(state.scores)) {
    if (area.history.length >= 2) {
      const first = area.history[0].score;
      const last = area.history[area.history.length - 1].score;
      if (last - first >= 20) earn('improver');
    }
  }

  // Time-based stickers
  const hour = new Date().getHours();
  if (hour >= 22 || hour < 5) earn('night-owl');
  if (hour >= 4 && hour < 7) earn('early-bird');
  const day = new Date().getDay();
  if (day === 0 || day === 6) {
    // Check if trained on both weekend days this week
    const weekendDates = state.results.filter(r => {
      const d = new Date(r.date);
      return d.getDay() === 0 || d.getDay() === 6;
    });
    const weekendDaysSet = new Set(weekendDates.map(r => new Date(r.date).toDateString()));
    if (weekendDaysSet.size >= 2) earn('weekend-warrior');
  }
}

/** Track meditation completion and earn stickers */
export function saveMeditationCompletion(meditationId: string, sessionType: 'quick' | 'deep') {
  const state = loadState();

  // Store meditation completions in a local array
  if (!state.meditationCompletions) state.meditationCompletions = [];
  state.meditationCompletions.push({ meditationId, sessionType, date: new Date().toISOString() });

  const medCount = state.meditationCompletions.length;
  const earn = (id: string) => {
    const s = state.stickers.find(st => st.id === id);
    if (s && !s.earned) { s.earned = true; s.earnedDate = new Date().toISOString(); }
  };

  earn('first-meditation');
  if (medCount >= 5) earn('meditation-5');
  if (medCount >= 20) earn('meditation-20');
  if (sessionType === 'deep') earn('deep-diver');

  const uniqueMeditations = new Set(state.meditationCompletions.map(m => m.meditationId));
  if (uniqueMeditations.size >= 10) earn('all-meditations');

  // Update streak for meditation too
  const today = new Date().toDateString();
  const lastActive = state.streak.lastActiveDate;
  if (lastActive !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (lastActive === yesterday) {
      state.streak.current += 1;
    } else {
      state.streak.current = 1;
    }
    state.streak.lastActiveDate = today;
    state.streak.longest = Math.max(state.streak.longest, state.streak.current);
    state.streak.weeklyCount += 1;
  }

  saveState(state);
  return state;
}

export function addFeedback(feedback: ExerciseFeedback) {
  const state = loadState();
  state.feedback.push(feedback);
  if (!feedback.liked) {
    state.dislikedVariants.push(`${feedback.exerciseId}:${feedback.variantId}`);
  }
  saveState(state);
}

export function getScoresMap(): Record<string, number> {
  const state = loadState();
  const map: Record<string, number> = {};
  for (const [area, data] of Object.entries(state.scores)) {
    map[area] = data.score;
  }
  return map;
}
