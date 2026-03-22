import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserProfile, Gender } from '@/lib/types';
import { saveProfileToDB } from '@/lib/dbService';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useSubscription } from '@/hooks/useSubscription';

interface ProfileSettingsProps {
  profile: UserProfile;
  onSave: (updated: UserProfile) => void;
  onBack: () => void;
}

const GENDER_OPTIONS: { value: Gender; label: string; icon: string }[] = [
  { value: 'male', label: 'Male', icon: '♂️' },
  { value: 'female', label: 'Female', icon: '♀️' },
  { value: 'non-binary', label: 'Non-binary', icon: '⚧️' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say', icon: '🤐' },
];

const OCCUPATIONS = [
  'Student', 'Software Engineer', 'Designer', 'Marketing', 'Sales',
  'Healthcare', 'Education', 'Finance', 'Legal', 'Engineering',
  'Science & Research', 'Arts & Entertainment', 'Hospitality',
  'Retail', 'Construction', 'Government', 'Freelancer',
  'Business Owner', 'Homemaker', 'Retired', 'Other',
];

const PARENT_STATUSES = [
  { value: 'married', label: 'Married', icon: '💍' },
  { value: 'divorced', label: 'Divorced', icon: '📝' },
  { value: 'separated', label: 'Separated', icon: '↔️' },
  { value: 'single-parent', label: 'Single Parent', icon: '👤' },
  { value: 'widowed', label: 'Widowed', icon: '🕊️' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say', icon: '🤐' },
];

function getAgeGroup(age: number) {
  if (age < 10) return 'child' as const;
  if (age < 18) return 'teen' as const;
  if (age < 30) return 'young-adult' as const;
  if (age < 60) return 'adult' as const;
  return 'senior' as const;
}

export default function ProfileSettings({ profile, onSave, onBack }: ProfileSettingsProps) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [saving, setSaving] = useState(false);

  // Extended profile fields
  const currentYear = new Date().getFullYear();
  const [birthYear, setBirthYear] = useState(currentYear - profile.age);
  const [birthMonth, setBirthMonth] = useState(1);
  const [birthDay, setBirthDay] = useState(1);
  const [occupation, setOccupation] = useState('');
  const [workStartYear, setWorkStartYear] = useState(currentYear - 5);
  const [siblingsCount, setSiblingsCount] = useState(0);
  const [parentsStatus, setParentsStatus] = useState('unknown');
  const [kidsCount, setKidsCount] = useState(0);
  const [dataConsent, setDataConsent] = useState(false);
  const [extendedLoaded, setExtendedLoaded] = useState(false);

  useEffect(() => {
    loadExtendedProfile();
  }, []);

  async function loadExtendedProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('extended_profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();
    if (data) {
      if (data.date_of_birth) {
        const d = new Date(data.date_of_birth as string);
        setBirthYear(d.getFullYear());
        setBirthMonth(d.getMonth() + 1);
        setBirthDay(d.getDate());
      }
      setOccupation((data.occupation as string) || '');
      if (data.work_start_date) setWorkStartYear(new Date(data.work_start_date as string).getFullYear());
      setSiblingsCount((data.siblings_count as number) || 0);
      setParentsStatus((data.parents_status as string) || 'unknown');
      setKidsCount((data.kids_count as number) || 0);
      setDataConsent(!!(data.data_consent));
    }
    setExtendedLoaded(true);
  }

  const hasChanges = name !== profile.name || age !== profile.age || gender !== profile.gender;
  const daysInMonth = new Date(birthYear, birthMonth, 0).getDate();

  const handleSave = async () => {
    if (!name.trim()) { toast.error('Name cannot be empty'); return; }
    if (age < 5 || age > 120) { toast.error('Please enter a valid age (5–120)'); return; }

    setSaving(true);
    const updated: UserProfile = {
      ...profile,
      name: name.trim(),
      age,
      gender,
      ageGroup: getAgeGroup(age),
    };

    try {
      await saveProfileToDB(updated);

      // Save extended profile
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const dob = `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(Math.min(birthDay, daysInMonth)).padStart(2, '0')}`;
        const fields: Record<string, any> = {
          user_id: user.id,
          date_of_birth: dob,
          occupation: occupation || null,
          work_start_date: `${workStartYear}-01-01`,
          siblings_count: siblingsCount,
          parents_status: parentsStatus,
          kids_count: kidsCount,
          data_consent: dataConsent,
          data_consent_date: dataConsent ? new Date().toISOString() : null,
          profile_completeness: 100,
          updated_at: new Date().toISOString(),
        };

        const { data: existing } = await supabase
          .from('extended_profiles')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (existing) {
          await (supabase.from('extended_profiles').update(fields) as any).eq('user_id', user.id);
        } else {
          await (supabase.from('extended_profiles') as any).insert(fields);
        }
      }

      toast.success('Profile updated!');
      onSave(updated);
    } catch {
      toast.error('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={onBack} className="text-muted-foreground hover:text-foreground transition-colors text-lg">←</button>
          <h1 className="font-display font-bold text-lg text-foreground">Profile Settings</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Avatar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-full overflow-hidden shadow-warm">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full gradient-warm flex items-center justify-center text-3xl text-primary-foreground font-bold">
                {name.charAt(0).toUpperCase() || '?'}
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{profile.email || 'No email'}</p>
        </motion.div>

        {/* Name */}
        <Section title="Display Name" delay={0.05}>
          <input type="text" value={name} onChange={e => setName(e.target.value)} maxLength={50}
            className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            placeholder="Your name" />
        </Section>

        {/* Age */}
        <Section title="Age" delay={0.1}>
          <input type="number" value={age} onChange={e => setAge(parseInt(e.target.value) || 0)} min={5} max={120}
            className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all" />
          <p className="text-xs text-muted-foreground mt-1">
            Age group: <span className="font-medium text-foreground capitalize">{getAgeGroup(age)}</span>
          </p>
        </Section>

        {/* Gender */}
        <Section title="Gender" delay={0.15}>
          <div className="grid grid-cols-2 gap-3">
            {GENDER_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => setGender(opt.value)}
                className={`px-4 py-3 rounded-xl text-sm font-medium transition-all border ${
                  gender === opt.value
                    ? 'gradient-warm text-primary-foreground border-transparent shadow-warm'
                    : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                }`}>
                {opt.icon} {opt.label}
              </button>
            ))}
          </div>
        </Section>

        {/* Date of Birth */}
        <Section title="📅 Date of Birth" delay={0.2}>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Year</label>
              <input type="range" min={1930} max={currentYear - 5} value={birthYear} onChange={e => setBirthYear(parseInt(e.target.value))} className="w-full accent-primary" />
              <p className="text-center text-sm font-bold text-foreground">{birthYear}</p>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Month</label>
              <input type="range" min={1} max={12} value={birthMonth} onChange={e => setBirthMonth(parseInt(e.target.value))} className="w-full accent-primary" />
              <p className="text-center text-sm font-bold text-foreground">{new Date(2000, birthMonth - 1).toLocaleString(undefined, { month: 'short' })}</p>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Day</label>
              <input type="range" min={1} max={daysInMonth} value={Math.min(birthDay, daysInMonth)} onChange={e => setBirthDay(parseInt(e.target.value))} className="w-full accent-primary" />
              <p className="text-center text-sm font-bold text-foreground">{Math.min(birthDay, daysInMonth)}</p>
            </div>
          </div>
        </Section>

        {/* Occupation */}
        <Section title="💼 Occupation" delay={0.25}>
          <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
            {OCCUPATIONS.map(occ => (
              <button key={occ} onClick={() => setOccupation(occ)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border ${
                  occupation === occ
                    ? 'gradient-warm text-primary-foreground border-transparent shadow-warm'
                    : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                }`}>
                {occ}
              </button>
            ))}
          </div>
        </Section>

        {/* Work Experience */}
        <Section title="🏢 Work Experience" delay={0.3}>
          <input type="range" min={1970} max={currentYear} value={workStartYear} onChange={e => setWorkStartYear(parseInt(e.target.value))} className="w-full accent-primary" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>1970</span>
            <span className="text-base font-bold text-foreground">{workStartYear}</span>
            <span>{currentYear}</span>
          </div>
          <p className="text-center text-xs text-muted-foreground">~{currentYear - workStartYear} years of experience</p>
        </Section>

        {/* Family Demographics */}
        <Section title="👨‍👩‍👧 Family Demographics" delay={0.35}>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted-foreground">Siblings: <span className="font-bold text-foreground">{siblingsCount}</span></label>
              <input type="range" min={0} max={10} value={siblingsCount} onChange={e => setSiblingsCount(parseInt(e.target.value))} className="w-full accent-primary" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Parents' status</label>
              <div className="grid grid-cols-3 gap-2">
                {PARENT_STATUSES.map(ps => (
                  <button key={ps.value} onClick={() => setParentsStatus(ps.value)}
                    className={`px-2 py-2 rounded-xl text-xs font-medium transition-all border ${
                      parentsStatus === ps.value
                        ? 'gradient-warm text-primary-foreground border-transparent shadow-warm'
                        : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                    }`}>
                    {ps.icon} {ps.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Kids: <span className="font-bold text-foreground">{kidsCount}</span></label>
              <input type="range" min={0} max={10} value={kidsCount} onChange={e => setKidsCount(parseInt(e.target.value))} className="w-full accent-primary" />
            </div>
          </div>
        </Section>

        {/* Data Consent */}
        <Section title="🔒 Data Sharing Preferences" delay={0.4}>
          <button
            onClick={() => setDataConsent(!dataConsent)}
            className={`w-full p-4 rounded-xl text-left border transition-all ${
              dataConsent
                ? 'bg-primary/5 border-primary/20'
                : 'bg-muted border-border'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {dataConsent ? '✅ Premium Enabled' : 'Enable Premium Features'}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {dataConsent
                    ? 'Anonymized data shared for research. Tap to revoke.'
                    : 'Share anonymous data to unlock premium features'}
                </p>
              </div>
              <div className={`w-10 h-6 rounded-full transition-colors ${dataConsent ? 'bg-primary' : 'bg-muted-foreground/30'} relative`}>
                <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-background shadow transition-transform ${dataConsent ? 'translate-x-4' : 'translate-x-0.5'}`} />
              </div>
            </div>
          </button>
        </Section>

        {/* Brain Dominance */}
        <Section title="Brain Dominance" delay={0.45}>
          <p className="text-sm text-muted-foreground">
            Current: <span className="font-medium text-foreground capitalize">{profile.brainDominance}</span>
          </p>
          <p className="text-xs text-muted-foreground">Retake the quiz from Training tab to update.</p>
        </Section>

        {/* Subscription Status */}
        <SubscriptionSection delay={0.48} />

        {/* Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="space-y-3">
          <button onClick={handleSave} disabled={saving}
            className="w-full py-3 rounded-xl gradient-warm text-primary-foreground text-sm font-bold shadow-warm hover:shadow-lg transition-all disabled:opacity-50">
            {saving ? 'Saving…' : 'Save All Changes'}
          </button>
          <button onClick={handleSignOut}
            className="w-full py-3 rounded-xl text-sm font-medium bg-muted text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors border border-border">
            Sign Out
          </button>
        </motion.div>
      </main>
    </div>
  );
}

function Section({ title, delay, children }: { title: string; delay: number; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="bg-card rounded-2xl p-6 shadow-soft border border-border space-y-3">
      <label className="text-sm font-semibold text-foreground">{title}</label>
      {children}
    </motion.div>
  );
}

function SubscriptionSection({ delay }: { delay: number }) {
  const { subscribed, subscriptionEnd, loading, startCheckout, openPortal } = useSubscription();

  return (
    <Section title="💎 Subscription" delay={delay}>
      {loading ? (
        <p className="text-sm text-muted-foreground">Checking subscription status...</p>
      ) : subscribed ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-medium text-foreground">Deep Dive — Active</span>
          </div>
          {subscriptionEnd && (
            <p className="text-xs text-muted-foreground">
              Renews on {new Date(subscriptionEnd).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          )}
          <button
            onClick={openPortal}
            className="w-full py-2.5 rounded-xl text-sm font-medium bg-muted text-foreground hover:bg-accent transition-colors border border-border"
          >
            Manage Subscription
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-muted-foreground" />
            <span className="text-sm text-muted-foreground">Free Plan</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Unlock 21-minute Deep Dive meditation sessions for $2.99/month.
          </p>
          <button
            onClick={startCheckout}
            className="w-full py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity"
          >
            Upgrade to Deep Dive — $2.99/mo
          </button>
        </div>
      )}
    </Section>
  );
}
