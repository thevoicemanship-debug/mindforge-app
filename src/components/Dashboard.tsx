import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { UserProfile, Exercise, CognitiveArea, CognitiveScore, Streak, Sticker, BrainDominance } from '@/lib/types';
import { EXERCISES, getExercisesForUser, getRecommendedExercise } from '@/lib/exercises';
import { loadState, getScoresMap } from '@/lib/store';
import BrainHeatmap from '@/components/BrainHeatmap';
import StreakPanel from '@/components/StreakPanel';
import ExerciseCard from '@/components/ExerciseCard';
import GameEngine from '@/components/GameEngine';
import RealLifeBenefits from '@/components/RealLifeBenefits';
import LifestyleTips from '@/components/LifestyleTips';
import GoalCurriculum from '@/components/GoalCurriculum';
import BrainDominanceQuiz from '@/components/BrainDominanceQuiz';
import ProgressReports from '@/components/ProgressReports';
import Leaderboard from '@/components/Leaderboard';
import ProfileSettings from '@/components/ProfileSettings';
import ThemeToggle from '@/components/ThemeToggle';
import NotificationBell from '@/components/NotificationBell';
import SocialShareDialog from '@/components/SocialShareDialog';
import FeedbackDialog from '@/components/FeedbackDialog';
import InviteFriendsDialog from '@/components/InviteFriendsDialog';
import EmotionalWellness from '@/components/EmotionalWellness';
import ProfileEnrichmentPrompt from '@/components/ProfileEnrichmentPrompt';
import MeditationSection from '@/components/MeditationSection';
import JournalTab from '@/components/JournalTab';
import AdminConsole from '@/components/AdminConsole';
import { useAdminRole } from '@/hooks/useAdminRole';
import { setupDailyReminders } from '@/lib/notificationService';

interface DashboardProps {
  profile: UserProfile;
  onProfileUpdate?: (p: UserProfile) => void;
}

type DashboardTab = 'train' | 'goals' | 'tips' | 'progress' | 'leaderboard' | 'mindcheck' | 'meditate' | 'journal';

export default function Dashboard({ profile, onProfileUpdate }: DashboardProps) {
  const [state, setState] = useState(loadState());
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [tab, setTab] = useState<DashboardTab>('train');
  const [showBenefitsFor, setShowBenefitsFor] = useState<Exercise | null>(null);
  const [showDominanceQuiz, setShowDominanceQuiz] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [showEnrichment, setShowEnrichment] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const { isAdmin } = useAdminRole();

  const refresh = () => setState(loadState());

  useEffect(() => { refresh(); setupDailyReminders(); }, []);

  const available = getExercisesForUser(profile.age);
  const scores = getScoresMap();
  const hour = new Date().getHours();
  const recommended = getRecommendedExercise(scores, profile.age, hour, profile.gender);
  const brainDominance: BrainDominance = state.profile?.brainDominance || 'unknown';

  if (showAdmin) {
    return <AdminConsole onBack={() => setShowAdmin(false)} />;
  }

  if (showSettings) {
    return (
      <ProfileSettings
        profile={profile}
        onSave={(updated) => { setShowSettings(false); onProfileUpdate?.(updated); }}
        onBack={() => setShowSettings(false)}
      />
    );
  }

  if (showDominanceQuiz) {
    return (
      <BrainDominanceQuiz
        onComplete={() => { setShowDominanceQuiz(false); refresh(); }}
        onBack={() => setShowDominanceQuiz(false)}
      />
    );
  }

  if (activeExercise) {
    return (
      <GameEngine
        exercise={activeExercise}
        onComplete={() => { setActiveExercise(null); refresh(); }}
        onBack={() => setActiveExercise(null)}
      />
    );
  }

  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const totalSessions = state.results.length;

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🧠</span>
            <span className="font-display font-bold text-lg text-foreground">MindForge</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <span>🔥</span>
              <span className="font-semibold text-foreground">{state.streak.current}</span>
            </div>
            <ThemeToggle />
            <NotificationBell />
            <button
              onClick={() => setShowShare(true)}
              className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm hover:bg-accent transition-colors"
              title="Share"
            >
              📤
            </button>
            <button
              onClick={() => setShowInvite(true)}
              className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm hover:bg-accent transition-colors"
              title="Invite friends"
            >
              👥
            </button>
            <button
              onClick={() => setShowFeedback(true)}
              className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm hover:bg-accent transition-colors"
              title="Feedback / Report Bug"
            >
              💬
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-sm font-bold hover:ring-2 hover:ring-primary/40 transition-all cursor-pointer"
              title="Profile settings"
            >
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <span className="w-full h-full gradient-warm flex items-center justify-center text-primary-foreground">
                  {profile.name.charAt(0).toUpperCase()}
                </span>
              )}
            </button>
            <button
              onClick={async () => { await supabase.auth.signOut(); window.location.reload(); }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-muted text-muted-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
              title="Sign out"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
            {greeting}, {profile.name} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            {totalSessions === 0
              ? "Let's start training your brain today!"
              : `You've completed ${totalSessions} session${totalSessions > 1 ? 's' : ''}. Keep it up!`}
          </p>
        </motion.div>

        {/* Tab switch */}
        <div className="flex gap-2 flex-wrap">
          {([
            { id: 'train' as DashboardTab, icon: '🏋️', label: 'Training' },
            { id: 'meditate' as DashboardTab, icon: '🕉️', label: 'Meditate' },
            { id: 'journal' as DashboardTab, icon: '📔', label: 'Journal' },
            { id: 'progress' as DashboardTab, icon: '📊', label: 'Progress' },
            { id: 'goals' as DashboardTab, icon: '🎯', label: 'Goals' },
            { id: 'tips' as DashboardTab, icon: '🌟', label: 'Lifestyle Tips' },
            { id: 'mindcheck' as DashboardTab, icon: '🧘', label: 'MindCheck' },
            { id: 'leaderboard' as DashboardTab, icon: '🏅', label: 'Leaderboard' },
          ]).map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                tab === t.id ? 'gradient-warm text-primary-foreground shadow-warm' : 'bg-muted text-muted-foreground hover:bg-accent'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {tab === 'train' ? (
          <>
            {/* Suggestion banner */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-4 rounded-2xl gradient-warm text-primary-foreground shadow-warm"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{recommended.icon}</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm">Today's Recommendation</p>
                  <p className="text-sm opacity-90">
                    {getSuggestionReason(recommended, scores, hour, profile)}
                  </p>
                </div>
                <button
                  onClick={() => setActiveExercise(recommended)}
                  className="px-4 py-2 rounded-xl bg-primary-foreground/20 text-primary-foreground text-sm font-semibold hover:bg-primary-foreground/30 transition-colors"
                >
                  Start
                </button>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Brain Map + Streaks */}
              <div className="lg:col-span-1 space-y-6">
                <BrainHeatmap
                  scores={state.scores}
                  onAreaClick={setActiveExercise}
                  brainDominance={brainDominance}
                  onTakeDominanceQuiz={() => setShowDominanceQuiz(true)}
                />
                <StreakPanel streak={state.streak} stickers={state.stickers} />

                {showBenefitsFor && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card rounded-2xl p-5 shadow-soft border border-border"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-display text-base font-bold text-foreground">🎯 Real-Life Impact</h3>
                      <button onClick={() => setShowBenefitsFor(null)} className="text-muted-foreground text-sm hover:text-foreground">✕</button>
                    </div>
                    <RealLifeBenefits exercise={showBenefitsFor} />
                  </motion.div>
                )}
              </div>

              {/* Right: Exercises */}
              <div className="lg:col-span-2 space-y-4">
                <h2 className="font-display text-xl font-bold text-foreground">Training Exercises</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {available.map(exercise => (
                    <div key={exercise.id}>
                      <ExerciseCard
                        exercise={exercise}
                        recommended={exercise.id === recommended.id}
                        onStart={setActiveExercise}
                      />
                      <button
                        onClick={() => setShowBenefitsFor(exercise)}
                        className="mt-2 w-full text-xs text-primary font-medium hover:underline"
                      >
                        View real-life benefits →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : tab === 'progress' ? (
          <ProgressReports />
        ) : tab === 'goals' ? (
          <GoalCurriculum onStartExercise={setActiveExercise} onNavigateToMeditate={() => setTab('meditate')} />
        ) : tab === 'leaderboard' ? (
          <Leaderboard />
        ) : tab === 'mindcheck' ? (
          <EmotionalWellness onStartExercise={(ex) => { setActiveExercise(ex); }} onNavigateToMeditate={() => setTab('meditate')} />
        ) : tab === 'meditate' ? (
          <MeditationSection />
        ) : tab === 'journal' ? (
          <JournalTab />
        ) : (
          <LifestyleTips onNavigateToMeditate={() => setTab('meditate')} />
        )}

        {/* Progressive profile enrichment prompt */}
        <ProfileEnrichmentPrompt
          sessionCount={totalSessions}
          onDismiss={() => setShowEnrichment(false)}
        />
      </main>

      <SocialShareDialog open={showShare} onClose={() => setShowShare(false)} />
      <FeedbackDialog open={showFeedback} onClose={() => setShowFeedback(false)} userName={profile.name} userEmail={profile.email} />
      <InviteFriendsDialog open={showInvite} onClose={() => setShowInvite(false)} userName={profile.name} />
    </div>
  );
}

function getSuggestionReason(
  exercise: Exercise,
  scores: Record<string, number>,
  hour: number,
  profile: UserProfile,
): string {
  const score = scores[exercise.cognitiveArea] ?? 0;

  if (score === 0) return `You haven't tested your ${exercise.cognitiveArea} yet. Let's establish a baseline!`;
  if (score < 40) return `Your ${exercise.cognitiveArea} score is ${score}%. Let's improve it with ${exercise.name}.`;
  if (hour < 10) return `Morning sessions are great for ${exercise.cognitiveArea} training. Start your day strong!`;
  if (hour > 20) return `Evening practice helps consolidate learning. Try some calming ${exercise.cognitiveArea} exercises.`;
  return `Based on your profile, ${exercise.name} will help strengthen your ${exercise.cognitiveArea}.`;
}
