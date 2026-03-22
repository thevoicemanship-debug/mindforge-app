import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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

interface ProfileEnrichmentPromptProps {
  sessionCount: number;
  onDismiss: () => void;
}

export default function ProfileEnrichmentPrompt({ sessionCount, onDismiss }: ProfileEnrichmentPromptProps) {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // DOB
  const currentYear = new Date().getFullYear();
  const [birthYear, setBirthYear] = useState(1995);
  const [birthMonth, setBirthMonth] = useState(1);
  const [birthDay, setBirthDay] = useState(1);

  // Occupation
  const [occupation, setOccupation] = useState('');

  // Work experience
  const [workStartYear, setWorkStartYear] = useState(currentYear - 5);

  // Family
  const [siblingsCount, setSiblingsCount] = useState(0);
  const [parentsStatus, setParentsStatus] = useState('unknown');
  const [kidsCount, setKidsCount] = useState(0);

  useEffect(() => {
    checkShouldShow();
  }, [sessionCount]);

  async function checkShouldShow() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('extended_profiles')
      .select('profile_completeness')
      .eq('user_id', user.id)
      .maybeSingle();

    // Show at milestones: 5, 15, 30 sessions — only if profile incomplete
    const milestones = [5, 15, 30];
    const completeness = data?.profile_completeness || 0;
    if (milestones.includes(sessionCount) && completeness < 100) {
      setShow(true);
    }
  }

  const daysInMonth = new Date(birthYear, birthMonth, 0).getDate();

  async function handleSave() {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }

    const dob = `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(Math.min(birthDay, daysInMonth)).padStart(2, '0')}`;
    const workStart = `${workStartYear}-01-01`;

    const fields: Record<string, any> = {
      user_id: user.id,
      updated_at: new Date().toISOString(),
    };

    if (step >= 0) fields.date_of_birth = dob;
    if (step >= 1 && occupation) fields.occupation = occupation;
    if (step >= 2) fields.work_start_date = workStart;
    if (step >= 3) {
      fields.siblings_count = siblingsCount;
      fields.parents_status = parentsStatus;
      fields.kids_count = kidsCount;
    }
    fields.profile_completeness = Math.min(100, (step + 1) * 25);

    // Upsert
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

    toast.success('Profile updated! Thanks for sharing.');
    setSaving(false);
    setShow(false);
    onDismiss();
  }

  if (!show) return null;

  const STEPS = [
    // Step 0: DOB
    <div key="dob" className="space-y-4">
      <h3 className="text-sm font-bold text-foreground">📅 Date of Birth</h3>
      <p className="text-xs text-muted-foreground">Helps us calibrate exercises to your cognitive stage</p>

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
    </div>,

    // Step 1: Occupation
    <div key="occupation" className="space-y-3">
      <h3 className="text-sm font-bold text-foreground">💼 Occupation</h3>
      <p className="text-xs text-muted-foreground">Helps personalize cognitive area focus</p>
      <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
        {OCCUPATIONS.map(occ => (
          <button
            key={occ}
            onClick={() => setOccupation(occ)}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border ${
              occupation === occ
                ? 'gradient-warm text-primary-foreground border-transparent shadow-warm'
                : 'bg-muted text-muted-foreground border-border hover:bg-accent'
            }`}
          >
            {occ}
          </button>
        ))}
      </div>
    </div>,

    // Step 2: Work experience
    <div key="work" className="space-y-4">
      <h3 className="text-sm font-bold text-foreground">🏢 Work Experience</h3>
      <p className="text-xs text-muted-foreground">When did you start working?</p>
      <div>
        <input type="range" min={1970} max={currentYear} value={workStartYear} onChange={e => setWorkStartYear(parseInt(e.target.value))} className="w-full accent-primary" />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>1970</span>
          <span className="text-lg font-bold text-foreground">{workStartYear}</span>
          <span>{currentYear}</span>
        </div>
        <p className="text-center text-xs text-muted-foreground mt-1">
          ~{currentYear - workStartYear} years of experience
        </p>
      </div>
    </div>,

    // Step 3: Family
    <div key="family" className="space-y-4">
      <h3 className="text-sm font-bold text-foreground">👨‍👩‍👧 Family Demographics</h3>
      <p className="text-xs text-muted-foreground">Optional — helps with research insights</p>

      <div className="space-y-3">
        <div>
          <label className="text-xs text-muted-foreground">Number of siblings</label>
          <input type="range" min={0} max={10} value={siblingsCount} onChange={e => setSiblingsCount(parseInt(e.target.value))} className="w-full accent-primary" />
          <p className="text-center text-sm font-bold text-foreground">{siblingsCount}</p>
        </div>

        <div>
          <label className="text-xs text-muted-foreground block mb-1">Parents' status</label>
          <div className="grid grid-cols-3 gap-2">
            {PARENT_STATUSES.map(ps => (
              <button
                key={ps.value}
                onClick={() => setParentsStatus(ps.value)}
                className={`px-2 py-2 rounded-xl text-xs font-medium transition-all border ${
                  parentsStatus === ps.value
                    ? 'gradient-warm text-primary-foreground border-transparent shadow-warm'
                    : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                }`}
              >
                {ps.icon} {ps.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-muted-foreground">Number of kids</label>
          <input type="range" min={0} max={10} value={kidsCount} onChange={e => setKidsCount(parseInt(e.target.value))} className="w-full accent-primary" />
          <p className="text-center text-sm font-bold text-foreground">{kidsCount}</p>
        </div>
      </div>
    </div>,
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className="bg-card rounded-2xl p-6 shadow-lg border border-border w-full max-w-md max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-primary font-medium">🎉 Complete your profile</p>
            <p className="text-xs text-muted-foreground">Step {step + 1} of {STEPS.length} • All fields optional</p>
          </div>
          <button onClick={onDismiss} className="text-muted-foreground hover:text-foreground text-sm">✕</button>
        </div>

        {/* Progress */}
        <div className="flex gap-1 mb-5">
          {STEPS.map((_, i) => (
            <div key={i} className={`flex-1 h-1.5 rounded-full ${i <= step ? 'gradient-warm' : 'bg-muted'}`} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            {STEPS[step]}
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-2 mt-5">
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)} className="flex-1 py-2.5 rounded-xl bg-muted text-muted-foreground text-sm font-medium hover:bg-accent transition-colors">
              ← Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button onClick={() => setStep(s => s + 1)} className="flex-1 py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity">
              Next →
            </button>
          ) : (
            <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity disabled:opacity-50">
              {saving ? 'Saving…' : 'Save Profile'}
            </button>
          )}
        </div>

        <button onClick={onDismiss} className="w-full mt-2 text-xs text-muted-foreground hover:text-foreground transition-colors text-center">
          Skip for now
        </button>
      </motion.div>
    </motion.div>
  );
}
