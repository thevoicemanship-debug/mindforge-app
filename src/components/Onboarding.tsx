import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProfile, Gender } from '@/lib/types';
import { getAgeGroup, saveProfile } from '@/lib/store';
import { saveProfileToDB } from '@/lib/dbService';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const GENDERS: { value: Gender; label: string; emoji: string }[] = [
  { value: 'male', label: 'Male', emoji: '♂️' },
  { value: 'female', label: 'Female', emoji: '♀️' },
  { value: 'non-binary', label: 'Non-binary', emoji: '⚧️' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say', emoji: '🤫' },
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState<Gender | null>(null);

  const handleFinish = () => {
    if (!gender) return;
    const profile: UserProfile = {
      name: name || 'Explorer',
      age,
      gender,
      ageGroup: getAgeGroup(age),
      onboardingComplete: true,
      createdAt: new Date().toISOString(),
      brainDominance: 'unknown',
    };
    saveProfile(profile);
    saveProfileToDB(profile);
    onComplete(profile);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-8">
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i <= step ? 'w-8 gradient-warm' : 'w-2 bg-muted'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <StepWrapper key="welcome">
              <div className="text-center">
                <motion.div
                  className="text-6xl mb-6"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  🧠
                </motion.div>
                <h1 className="text-3xl font-display font-bold mb-3 text-foreground">
                  Welcome to <span className="text-gradient-warm">MindForge</span>
                </h1>
                <p className="text-muted-foreground mb-8 font-body">
                  Your personal brain training companion, backed by neuroscience research.
                </p>
                <button
                  onClick={() => setStep(1)}
                  className="w-full py-4 rounded-xl gradient-warm text-primary-foreground font-semibold text-lg shadow-warm hover:opacity-90 transition-opacity"
                >
                  Begin Your Journey
                </button>
              </div>
            </StepWrapper>
          )}

          {step === 1 && (
            <StepWrapper key="name">
              <h2 className="text-2xl font-display font-bold mb-2 text-foreground">What should we call you?</h2>
              <p className="text-muted-foreground mb-6">This helps us personalize your experience.</p>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-lg font-body"
                autoFocus
              />
              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(0)} className="flex-1 py-3 rounded-xl border border-border text-muted-foreground hover:bg-muted transition-colors">
                  Back
                </button>
                <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl gradient-warm text-primary-foreground font-semibold shadow-warm hover:opacity-90 transition-opacity">
                  Continue
                </button>
              </div>
            </StepWrapper>
          )}

          {step === 2 && (
            <StepWrapper key="age">
              <h2 className="text-2xl font-display font-bold mb-2 text-foreground">How old are you?</h2>
              <p className="text-muted-foreground mb-6">We tailor exercises to your age group for optimal results.</p>
              <div className="text-center mb-4">
                <span className="text-5xl font-display font-bold text-gradient-warm">{age}</span>
                <span className="text-muted-foreground ml-2">years</span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                value={age}
                onChange={e => setAge(parseInt(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer accent-primary"
                style={{ background: `linear-gradient(to right, hsl(30 80% 55%) ${((age - 5) / 95) * 100}%, hsl(var(--muted)) ${((age - 5) / 95) * 100}%)` }}
              />
              <div className="flex justify-between text-sm text-muted-foreground mt-1">
                <span>5</span>
                <span>100</span>
              </div>
              <p className="text-center mt-4 text-sm text-sage font-medium">
                Age group: {getAgeGroup(age).replace('-', ' ')}
              </p>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl border border-border text-muted-foreground hover:bg-muted transition-colors">
                  Back
                </button>
                <button onClick={() => setStep(3)} className="flex-1 py-3 rounded-xl gradient-warm text-primary-foreground font-semibold shadow-warm hover:opacity-90 transition-opacity">
                  Continue
                </button>
              </div>
            </StepWrapper>
          )}

          {step === 3 && (
            <StepWrapper key="gender">
              <h2 className="text-2xl font-display font-bold mb-2 text-foreground">Tell us about yourself</h2>
              <p className="text-muted-foreground mb-6">Used to personalize exercise recommendations.</p>
              <div className="grid grid-cols-2 gap-3">
                {GENDERS.map(g => (
                  <button
                    key={g.value}
                    onClick={() => setGender(g.value)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      gender === g.value
                        ? 'border-primary bg-primary/10 shadow-warm'
                        : 'border-border bg-card hover:border-primary/50'
                    }`}
                  >
                    <span className="text-2xl">{g.emoji}</span>
                    <p className="font-medium text-foreground mt-2">{g.label}</p>
                  </button>
                ))}
              </div>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl border border-border text-muted-foreground hover:bg-muted transition-colors">
                  Back
                </button>
                <button
                  onClick={handleFinish}
                  disabled={!gender}
                  className="flex-1 py-3 rounded-xl gradient-warm text-primary-foreground font-semibold shadow-warm hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  Start Training 🚀
                </button>
              </div>
            </StepWrapper>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function StepWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
      className="bg-card rounded-2xl p-8 shadow-soft border border-border"
    >
      {children}
    </motion.div>
  );
}
