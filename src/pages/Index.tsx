import { useState, useEffect } from 'react';
import { UserProfile } from '@/lib/types';
import { loadState } from '@/lib/store';
import { supabase } from '@/integrations/supabase/client';
import { loadProfileFromDB } from '@/lib/dbService';
import AuthPage from '@/components/AuthPage';
import Onboarding from '@/components/Onboarding';
import Dashboard from '@/components/Dashboard';
import DataConsentDialog from '@/components/DataConsentDialog';

export default function Index() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showConsent, setShowConsent] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        setIsAuthenticated(true);
        loadProfileFromDB().then(dbProfile => {
          if (dbProfile && dbProfile.onboardingComplete) {
            setProfile(dbProfile);
          } else {
            const state = loadState();
            if (state.profile?.onboardingComplete) {
              setProfile(state.profile);
            }
          }
        });
      } else {
        setIsAuthenticated(false);
        setProfile(null);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsAuthenticated(true);
        loadProfileFromDB().then(dbProfile => {
          if (dbProfile && dbProfile.onboardingComplete) {
            setProfile(dbProfile);
          } else {
            const state = loadState();
            if (state.profile?.onboardingComplete) {
              setProfile(state.profile);
            }
          }
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function checkConsentNeeded() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    const { data } = await (supabase.from('extended_profiles') as any)
      .select('data_consent')
      .eq('user_id', user.id)
      .maybeSingle();
    return !data; // No extended profile means consent not yet asked
  }

  async function handleOnboardingComplete(p: UserProfile) {
    setProfile(p);
    const needsConsent = await checkConsentNeeded();
    if (needsConsent) {
      setShowConsent(true);
    }
  }

  async function handleConsent(accepted: boolean) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await (supabase.from('extended_profiles') as any).insert({
        user_id: user.id,
        data_consent: accepted,
        data_consent_date: accepted ? new Date().toISOString() : null,
        profile_completeness: 0,
      });
    }
    setShowConsent(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-2xl animate-pulse-warm">🧠</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  if (!profile) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (showConsent) {
    return <DataConsentDialog onConsent={handleConsent} />;
  }

  return <Dashboard profile={profile} onProfileUpdate={setProfile} />;
}
