import { supabase } from '@/integrations/supabase/client';
import { UserProfile, CognitiveArea, ExerciseResult, BrainDominance } from './types';
import { getAgeGroup } from './store';

/** Save/update profile to database */
export async function saveProfileToDB(profile: UserProfile) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from('profiles').upsert({
    id: user.id,
    name: profile.name,
    age: profile.age,
    gender: profile.gender,
    age_group: profile.ageGroup,
    brain_dominance: profile.brainDominance || 'unknown',
  });
}

/** Load profile from database, pre-filling from Google metadata if available */
export async function loadProfileFromDB(): Promise<UserProfile | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();

  // If profile exists but name is empty, try to fill from Google metadata
  const googleName = user.user_metadata?.full_name || user.user_metadata?.name || '';
  const googleAvatar = user.user_metadata?.avatar_url || '';

  if (data) {
    // Auto-fill name from Google if profile name is empty
    if (!data.name && googleName) {
      await supabase.from('profiles').update({ name: googleName }).eq('id', user.id);
      data.name = googleName;
    }

    return {
      name: data.name || googleName,
      age: data.age,
      gender: data.gender as any,
      ageGroup: getAgeGroup(data.age),
      onboardingComplete: !!(data.name || googleName) && (data.name || googleName).length > 0,
      createdAt: data.created_at,
      email: user.email,
      brainDominance: (data.brain_dominance as BrainDominance) || 'unknown',
      avatarUrl: googleAvatar,
    };
  }

  // No profile row yet — return with Google metadata if available
  if (googleName) {
    return {
      name: googleName,
      age: 25,
      gender: 'prefer-not-to-say',
      ageGroup: 'adult',
      onboardingComplete: false,
      createdAt: new Date().toISOString(),
      email: user.email,
      brainDominance: 'unknown',
      avatarUrl: googleAvatar,
    };
  }

  return null;
}

/** Save exercise result to database and update scores + leaderboard */
export async function saveResultToDB(result: ExerciseResult) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  // Insert exercise result
  await supabase.from('exercise_results').insert({
    user_id: user.id,
    exercise_id: result.exerciseId,
    variant_id: result.variantId,
    score: result.score,
    accuracy: result.accuracy,
    time_spent: Math.round(result.timeSpent),
    cognitive_area: result.cognitiveArea,
    difficulty_level: result.difficultyLevel || 1,
  });

  // Update cognitive score for this area
  await updateCognitiveScore(user.id, result.cognitiveArea);

  // Update streak
  await updateStreak(user.id);

  // Update leaderboard
  await updateLeaderboard(user.id);
}

async function updateCognitiveScore(userId: string, area: string) {
  // Get last 10 results for this area
  const { data: results } = await supabase
    .from('exercise_results')
    .select('score')
    .eq('user_id', userId)
    .eq('cognitive_area', area)
    .order('created_at', { ascending: false })
    .limit(10);

  if (!results || results.length === 0) return;

  const avgScore = Math.round(results.reduce((s, r) => s + r.score, 0) / results.length);

  // Upsert cognitive score
  const { data: existing } = await supabase
    .from('cognitive_scores')
    .select('id')
    .eq('user_id', userId)
    .eq('area', area)
    .maybeSingle();

  if (existing) {
    await supabase.from('cognitive_scores').update({ score: avgScore, updated_at: new Date().toISOString() }).eq('id', existing.id);
  } else {
    await supabase.from('cognitive_scores').insert({ user_id: userId, area, score: avgScore });
  }
}

async function updateStreak(userId: string) {
  const today = new Date().toDateString();

  const { data: existing } = await supabase
    .from('user_streaks')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (existing) {
    const lastActive = existing.last_active_date;
    if (lastActive !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const newCurrent = lastActive === yesterday ? existing.current_streak + 1 : 1;
      const newLongest = Math.max(existing.longest_streak, newCurrent);

      await supabase.from('user_streaks').update({
        current_streak: newCurrent,
        longest_streak: newLongest,
        last_active_date: today,
        weekly_count: existing.weekly_count + 1,
        updated_at: new Date().toISOString(),
      }).eq('user_id', userId);
    }
  } else {
    await supabase.from('user_streaks').insert({
      user_id: userId,
      current_streak: 1,
      longest_streak: 1,
      last_active_date: today,
      weekly_count: 1,
    });
  }
}

async function updateLeaderboard(userId: string) {
  // Get all exercise results for this user
  const { data: results } = await supabase
    .from('exercise_results')
    .select('score, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  // Get meditation sessions too
  const { data: medSessions } = await supabase
    .from('meditation_sessions')
    .select('duration_seconds, created_at, completed')
    .eq('user_id', userId)
    .eq('completed', true);

  if ((!results || results.length === 0) && (!medSessions || medSessions.length === 0)) return;

  const { data: profile } = await supabase.from('profiles').select('name').eq('id', userId).maybeSingle();

  // Combine exercise results with meditation "scores" (meditation contributes a base score)
  const allScores = [
    ...(results || []).map(r => ({ score: r.score, created_at: r.created_at })),
    ...(medSessions || []).map(m => ({
      score: m.duration_seconds >= 1260 ? 85 : 70, // Deep = 85, Quick = 70
      created_at: m.created_at,
    })),
  ].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  const sessionCount = allScores.length;
  const phase = sessionCount <= 20 ? 'baseline' : sessionCount <= 50 ? 'growth' : 'mastery';
  const multiplier = phase === 'baseline' ? 0.5 : phase === 'growth' ? 1.0 : 1.8;

  // Compute MFI: compare last 10 vs first 10
  const first10 = allScores.slice(0, Math.min(10, allScores.length));
  const last10 = allScores.slice(-Math.min(10, allScores.length));
  const firstAvg = first10.reduce((s, r) => s + r.score, 0) / first10.length;
  const lastAvg = last10.reduce((s, r) => s + r.score, 0) / last10.length;
  const mfi = Math.round((lastAvg - firstAvg) * multiplier * 10) / 10;

  // Daily improvement
  const todayStr = new Date().toDateString();
  const todayResults = allScores.filter(r => new Date(r.created_at).toDateString() === todayStr);
  const olderResults = allScores.filter(r => new Date(r.created_at).toDateString() !== todayStr);
  let dailyImprovement = 0;
  if (todayResults.length > 0 && olderResults.length > 0) {
    const todayAvg = todayResults.reduce((s, r) => s + r.score, 0) / todayResults.length;
    const olderAvg = olderResults.reduce((s, r) => s + r.score, 0) / olderResults.length;
    dailyImprovement = Math.round((todayAvg - olderAvg) * multiplier * 10) / 10;
  }

  // Weekly improvement
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const weekResults = allScores.filter(r => new Date(r.created_at) >= weekAgo);
  const preWeekResults = allScores.filter(r => new Date(r.created_at) < weekAgo);
  let weeklyImprovement = 0;
  if (weekResults.length > 0 && preWeekResults.length > 0) {
    const weekAvg = weekResults.reduce((s, r) => s + r.score, 0) / weekResults.length;
    const preAvg = preWeekResults.reduce((s, r) => s + r.score, 0) / preWeekResults.length;
    weeklyImprovement = Math.round((weekAvg - preAvg) * multiplier * 10) / 10;
  }

  const { data: existing } = await supabase
    .from('leaderboard_scores')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  const entry = {
    user_id: userId,
    display_name: profile?.name || 'Anonymous',
    mfi_score: mfi,
    daily_improvement: dailyImprovement,
    weekly_improvement: weeklyImprovement,
    session_count: sessionCount,
    phase,
    updated_at: new Date().toISOString(),
  };

  if (existing) {
    await supabase.from('leaderboard_scores').update(entry).eq('user_id', userId);
  } else {
    await supabase.from('leaderboard_scores').insert(entry);
  }
}

/** Save meditation session and update leaderboard */
export async function saveMeditationToDB(meditationId: string, sessionType: string, brainwave: string, durationSeconds: number) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await (supabase.from('meditation_sessions') as any).insert({
    user_id: user.id,
    meditation_id: meditationId,
    session_type: sessionType,
    brainwave,
    duration_seconds: durationSeconds,
    completed: true,
  });

  await updateStreak(user.id);
  await updateLeaderboard(user.id);
}

/** Fetch the real leaderboard from DB */
export async function fetchLeaderboard() {
  const { data: { user } } = await supabase.auth.getUser();
  const currentUserId = user?.id;

  const { data } = await supabase
    .from('leaderboard_scores')
    .select('*')
    .order('mfi_score', { ascending: false })
    .limit(50);

  if (!data) return [];

  return data.map((entry, i) => ({
    rank: i + 1,
    name: entry.display_name,
    improvementScore: Number(entry.mfi_score),
    sessions: entry.session_count,
    phase: entry.phase,
    isCurrentUser: entry.user_id === currentUserId,
    dailyImprovement: Number(entry.daily_improvement),
    weeklyImprovement: Number(entry.weekly_improvement),
  }));
}

/** Load scores from DB */
export async function loadScoresFromDB(): Promise<Record<string, number>> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return {};

  const { data } = await supabase
    .from('cognitive_scores')
    .select('area, score')
    .eq('user_id', user.id);

  const map: Record<string, number> = {};
  if (data) {
    for (const row of data) {
      map[row.area] = row.score;
    }
  }
  return map;
}

/** Load streak from DB */
export async function loadStreakFromDB() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { current: 0, longest: 0, lastActiveDate: '', weeklyCount: 0 };

  const { data } = await supabase
    .from('user_streaks')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!data) return { current: 0, longest: 0, lastActiveDate: '', weeklyCount: 0 };

  return {
    current: data.current_streak,
    longest: data.longest_streak,
    lastActiveDate: data.last_active_date,
    weeklyCount: data.weekly_count,
  };
}

/** Load exercise results from DB */
export async function loadResultsFromDB(): Promise<ExerciseResult[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from('exercise_results')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });

  if (!data) return [];

  return data.map(r => ({
    exerciseId: r.exercise_id,
    variantId: r.variant_id,
    score: r.score,
    accuracy: Number(r.accuracy),
    timeSpent: r.time_spent,
    date: r.created_at,
    cognitiveArea: r.cognitive_area as CognitiveArea,
    difficultyLevel: r.difficulty_level || 1,
  }));
}

/** Save brain dominance to DB */
export async function saveBrainDominanceToDB(dominance: BrainDominance) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from('profiles').update({ brain_dominance: dominance }).eq('id', user.id);
}
