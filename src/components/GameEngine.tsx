import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Exercise, ExerciseVariant, COGNITIVE_AREA_INFO } from '@/lib/types';
import { saveResult, addFeedback, loadState, getDifficultyLevel, setDifficultyLevel } from '@/lib/store';
import { saveResultToDB } from '@/lib/dbService';
import { Slider } from '@/components/ui/slider';
import BrainIntro from '@/components/BrainIntro';
import DiaryEntryDialog from '@/components/DiaryEntryDialog';

interface GameEngineProps {
  exercise: Exercise;
  onComplete: () => void;
  onBack: () => void;
}

const DIFFICULTY_LABELS = ['', 'Beginner', 'Novice', 'Learner', 'Developing', 'Intermediate', 'Skilled', 'Advanced', 'Expert', 'Master', 'Superhuman'];

export default function GameEngine({ exercise, onComplete, onBack }: GameEngineProps) {
  const state = loadState();
  const disliked = state.dislikedVariants || [];
  const availableVariants = exercise.variants.filter(
    v => !disliked.includes(`${exercise.id}:${v.id}`)
  );
  const [variant, setVariant] = useState<ExerciseVariant>(availableVariants[0] || exercise.variants[0]);
  const [phase, setPhase] = useState<'brain-intro' | 'info' | 'playing' | 'result' | 'feedback'>('brain-intro');
  const [score, setScore] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [startTime] = useState(Date.now());
  const [showDiary, setShowDiary] = useState(false);

  // Difficulty
  const [diffLevel, setDiffLevel] = useState(() => getDifficultyLevel(exercise.id));
  const [showDiffSlider, setShowDiffSlider] = useState(false);

  const handleDiffChange = (val: number[]) => {
    const newLevel = val[0];
    setDiffLevel(prev => ({ ...prev, level: newLevel, autoAdjust: false }));
    setDifficultyLevel(exercise.id, newLevel, false);
  };

  const toggleAutoAdjust = () => {
    const newAuto = !diffLevel.autoAdjust;
    setDiffLevel(prev => ({ ...prev, autoAdjust: newAuto }));
    setDifficultyLevel(exercise.id, diffLevel.level, newAuto);
  };

  const handleGameComplete = useCallback((gameScore: number, gameAccuracy: number) => {
    setScore(gameScore);
    setAccuracy(gameAccuracy);
    const resultData = {
      exerciseId: exercise.id,
      variantId: variant.id,
      score: gameScore,
      accuracy: gameAccuracy,
      timeSpent: (Date.now() - startTime) / 1000,
      date: new Date().toISOString(),
      cognitiveArea: exercise.cognitiveArea,
      difficultyLevel: diffLevel.level,
    };
    saveResult(resultData);
    saveResultToDB(resultData);
    // Refresh difficulty after auto-adjust
    setDiffLevel(getDifficultyLevel(exercise.id));
    setPhase('result');
  }, [exercise, variant, startTime, diffLevel.level]);

  const info = COGNITIVE_AREA_INFO[exercise.cognitiveArea];

  if (phase === 'brain-intro') {
    return (
      <BrainIntro
        exercise={exercise}
        onContinue={() => setPhase('info')}
        onBack={onBack}
      />
    );
  }

  const getResultMessage = () => {
    if (accuracy >= 90) return { emoji: '🏆', title: 'Incredible!', subtitle: 'You\'re performing at an elite level. Your brain is firing on all cylinders!' };
    if (accuracy >= 70) return { emoji: '🌟', title: 'Great Job!', subtitle: 'Strong performance! A few more sessions and you\'ll be in the top tier.' };
    if (accuracy >= 50) return { emoji: '👏', title: 'Solid Effort!', subtitle: 'You\'re building good neural pathways. Consistency is key — keep going!' };
    if (accuracy >= 30) return { emoji: '💪', title: 'Keep Building!', subtitle: 'Every session strengthens your brain. Check the tips below to level up.' };
    return { emoji: '🌱', title: 'Just Getting Started!', subtitle: 'Rome wasn\'t built in a day. Read the tips below — small changes make a big difference.' };
  };

  const resultMsg = getResultMessage();

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-muted-foreground hover:text-foreground transition-colors text-sm">
            ← Back
          </button>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-muted text-muted-foreground border border-border">
              LV.{diffLevel.level} {DIFFICULTY_LABELS[diffLevel.level]}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${info.gradient} text-primary-foreground`}>
              {info.label}
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {phase === 'info' && (
            <motion.div
              key="info"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-card rounded-2xl p-8 shadow-soft border border-border"
            >
              <div className="text-center mb-6">
                <div className="text-5xl mb-4">{exercise.icon}</div>
                <h2 className="text-2xl font-display font-bold text-foreground mb-2">{exercise.name}</h2>
                <p className="text-muted-foreground">{exercise.description}</p>
              </div>

              {/* Difficulty control */}
              <div className="mb-6 p-4 rounded-xl bg-muted/50 border border-border">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                    ⚙️ Difficulty Level
                  </h3>
                  <button
                    onClick={() => setShowDiffSlider(!showDiffSlider)}
                    className="text-xs text-primary hover:underline"
                  >
                    {showDiffSlider ? 'Hide' : 'Adjust'}
                  </button>
                </div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-foreground">{diffLevel.level}</span>
                      <span className="text-xs text-muted-foreground">/ 10</span>
                      <span className="text-xs font-medium text-primary">{DIFFICULTY_LABELS[diffLevel.level]}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden mt-1">
                      <div className="h-full gradient-warm rounded-full transition-all" style={{ width: `${diffLevel.level * 10}%` }} />
                    </div>
                  </div>
                </div>

                {showDiffSlider && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <Slider
                      value={[diffLevel.level]}
                      onValueChange={handleDiffChange}
                      min={1}
                      max={10}
                      step={1}
                      className="my-3"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground -mt-1 mb-2">
                      <span>1 Beginner</span>
                      <span>5 Intermediate</span>
                      <span>10 Superhuman</span>
                    </div>
                    <button
                      onClick={toggleAutoAdjust}
                      className={`text-xs px-3 py-1 rounded-full transition-colors ${
                        diffLevel.autoAdjust ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {diffLevel.autoAdjust ? '✓ Auto-adjust ON' : 'Auto-adjust OFF'}
                    </button>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {diffLevel.autoAdjust
                        ? 'Difficulty adjusts automatically based on your performance'
                        : 'Manual mode — adjust the slider yourself'}
                    </p>
                  </motion.div>
                )}
              </div>

              {/* How to play */}
              <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
                <h3 className="text-sm font-display font-bold text-foreground mb-3 flex items-center gap-2">
                  📖 How to Play
                </h3>
                <ol className="space-y-2">
                  {exercise.howToPlay.map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Variant selector */}
              <div className="mb-6">
                <p className="text-sm font-medium text-foreground mb-2 text-center">Choose a variant:</p>
                <div className="flex gap-2 justify-center flex-wrap">
                  {availableVariants.map(v => (
                    <button
                      key={v.id}
                      onClick={() => setVariant(v)}
                      className={`px-4 py-2 rounded-xl text-sm transition-all ${
                        variant.id === v.id
                          ? 'gradient-warm text-primary-foreground shadow-warm'
                          : 'bg-muted text-muted-foreground hover:bg-accent'
                      }`}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">{variant.description}</p>
              </div>

              {/* Research */}
              <div className="p-4 rounded-xl bg-muted/50 border border-border text-left mb-6">
                <p className="text-xs font-semibold text-foreground mb-1">📚 {exercise.researchBasis.title}</p>
                <p className="text-xs text-muted-foreground">{exercise.researchBasis.finding}</p>
                <p className="text-xs text-muted-foreground italic mt-1">{exercise.researchBasis.source}</p>
              </div>

              <p className="text-sm text-muted-foreground mb-2 text-center">
                🎯 Targets: <strong>{exercise.brainRegion}</strong>
                {' • '}
                {info.brainSide === 'both' ? '⚖️ Both hemispheres' : info.brainSide === 'left' ? '🔬 Left' : '🎨 Right'}
              </p>

              <button
                onClick={() => setPhase('playing')}
                className="w-full py-4 rounded-xl gradient-warm text-primary-foreground font-semibold text-lg shadow-warm hover:opacity-90 transition-opacity mt-4"
              >
                Play Now — Level {diffLevel.level}
              </button>
            </motion.div>
          )}

          {phase === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              {exercise.id === 'n-back' && <NBackGame variant={variant} difficultyLevel={diffLevel.level} onComplete={handleGameComplete} />}
              {exercise.id === 'stroop' && <StroopGame variant={variant} difficultyLevel={diffLevel.level} onComplete={handleGameComplete} />}
              {exercise.id === 'pattern-sequence' && <PatternGame variant={variant} difficultyLevel={diffLevel.level} onComplete={handleGameComplete} />}
              {exercise.id === 'reaction-speed' && <ReactionGame variant={variant} difficultyLevel={diffLevel.level} onComplete={handleGameComplete} />}
              {exercise.id === 'task-switch' && <TaskSwitchGame variant={variant} difficultyLevel={diffLevel.level} onComplete={handleGameComplete} />}
              {exercise.id === 'word-fluency' && <WordFluencyGame variant={variant} difficultyLevel={diffLevel.level} onComplete={handleGameComplete} />}
              {exercise.id === 'alternative-uses' && <AlternativeUsesGame variant={variant} difficultyLevel={diffLevel.level} onComplete={handleGameComplete} />}
              {exercise.id === 'lateral-thinking' && <LateralThinkingGame variant={variant} difficultyLevel={diffLevel.level} onComplete={handleGameComplete} />}
              {exercise.id === 'visual-creativity' && <VisualCreativityGame variant={variant} difficultyLevel={diffLevel.level} onComplete={handleGameComplete} />}
            </motion.div>
          )}

          {phase === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card rounded-2xl p-8 shadow-soft border border-border"
            >
              <div className="text-center">
                <motion.div className="text-6xl mb-4" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 0.5 }}>
                  {resultMsg.emoji}
                </motion.div>
                <h2 className="text-3xl font-display font-bold text-foreground mb-2">{resultMsg.title}</h2>
                <p className="text-sm text-muted-foreground mb-4">{resultMsg.subtitle}</p>
              </div>

              <div className="flex justify-center gap-8 my-6">
                <div>
                  <div className="text-3xl font-bold text-gradient-warm">{score}</div>
                  <p className="text-sm text-muted-foreground">Score</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground">{accuracy}%</div>
                  <p className="text-sm text-muted-foreground">Accuracy</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground">{diffLevel.level}</div>
                  <p className="text-sm text-muted-foreground">Level</p>
                </div>
              </div>

              {/* Difficulty feedback */}
              {diffLevel.autoAdjust && (
                <div className="mb-4 p-3 rounded-xl bg-muted/50 border border-border text-center">
                  <p className="text-xs text-muted-foreground">
                    {accuracy >= 85 && diffLevel.level < 10
                      ? `⬆️ Difficulty auto-increased to Level ${Math.min(10, diffLevel.level + 1)} for next session!`
                      : accuracy < 40 && diffLevel.level > 1
                      ? `⬇️ Difficulty adjusted to Level ${Math.max(1, diffLevel.level - 1)} — keep practicing!`
                      : `📊 Maintaining Level ${diffLevel.level} — ${DIFFICULTY_LABELS[diffLevel.level]}`}
                  </p>
                </div>
              )}

              {accuracy < 80 && (
                <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <h3 className="text-sm font-display font-bold text-foreground mb-2 flex items-center gap-2">
                    💡 Tips to Improve
                  </h3>
                  <ul className="space-y-2">
                    {exercise.improvementTips.map((tip, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {accuracy >= 80 && (
                <div className="mb-6 p-4 rounded-xl bg-secondary/10 border border-secondary/30">
                  <p className="text-sm text-foreground font-medium">🎉 You're in the top performance range!</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Your {info.label.toLowerCase()} is exceptional at Level {diffLevel.level}. {diffLevel.level < 10 ? 'Try a higher difficulty to push your limits!' : 'You\'ve reached Superhuman level! 🦸'}
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setPhase('feedback')}
                  className="flex-1 py-3 rounded-xl border border-border text-muted-foreground hover:bg-muted transition-colors"
                >
                  Give Feedback
                </button>
                <button
                  onClick={() => setShowDiary(true)}
                  className="flex-1 py-3 rounded-xl border border-border text-muted-foreground hover:bg-muted transition-colors"
                >
                  📝 Journal
                </button>
                <button
                  onClick={onComplete}
                  className="flex-1 py-3 rounded-xl gradient-warm text-primary-foreground font-semibold shadow-warm hover:opacity-90 transition-opacity"
                >
                  Continue
                </button>
              </div>

              <DiaryEntryDialog
                open={showDiary}
                onClose={() => setShowDiary(false)}
                entryType="exercise"
                exerciseId={exercise.id}
                exerciseName={exercise.name}
              />
            </motion.div>
          )}

          {phase === 'feedback' && (
            <FeedbackForm
              exerciseId={exercise.id}
              variantId={variant.id}
              variants={exercise.variants}
              onDone={() => setPhase('result')}
              onSwitchVariant={(v) => { setVariant(v); setPhase('info'); }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Difficulty scaling helpers
function getRounds(base: number, level: number): number {
  return base + Math.floor(level * 1.5);
}
function getTimeLimit(base: number, level: number): number {
  return Math.max(500, base - level * 100);
}

// ========== N-BACK GAME ==========
function NBackGame({ variant, difficultyLevel, onComplete }: { variant: ExerciseVariant; difficultyLevel: number; onComplete: (score: number, accuracy: number) => void }) {
  const N = Math.min(2 + Math.floor(difficultyLevel / 3), 5);
  const TOTAL_ROUNDS = getRounds(12, difficultyLevel);
  const [round, setRound] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [currentPos, setCurrentPos] = useState(-1);
  const [showingStimulus, setShowingStimulus] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [responded, setResponded] = useState(false);

  useEffect(() => {
    const seq: number[] = [];
    for (let i = 0; i < TOTAL_ROUNDS; i++) {
      if (i >= N && Math.random() > 0.6) seq.push(seq[i - N]);
      else seq.push(Math.floor(Math.random() * 9));
    }
    setSequence(seq);
  }, []);

  useEffect(() => {
    if (sequence.length === 0 || round >= TOTAL_ROUNDS) return;

    setCurrentPos(sequence[round]);
    setShowingStimulus(true);
    setResponded(false);

    const stimTime = Math.max(800, 1500 - difficultyLevel * 70);
    const totalTime = Math.max(1500, 2500 - difficultyLevel * 100);

    const hideTimer = setTimeout(() => setShowingStimulus(false), stimTime);
    const nextTimer = setTimeout(() => {
      if (!responded && round >= N) {
        const isMatch = sequence[round] === sequence[round - N];
        if (!isMatch) setCorrect(c => c + 1);
        setTotal(t => t + 1);
      }
      if (round + 1 >= TOTAL_ROUNDS) {
        const finalCorrect = correct;
        const finalTotal = total + 1;
        const acc = Math.round((finalCorrect / Math.max(finalTotal, 1)) * 100);
        setTimeout(() => onComplete(Math.min(100, Math.round(acc * 1.1)), acc), 300);
      } else {
        setRound(r => r + 1);
      }
    }, totalTime);

    return () => { clearTimeout(hideTimer); clearTimeout(nextTimer); };
  }, [round, sequence]);

  const handleResponse = (isMatch: boolean) => {
    if (responded || round < N) return;
    setResponded(true);
    const actualMatch = sequence[round] === sequence[round - N];
    if (isMatch === actualMatch) setCorrect(c => c + 1);
    setTotal(t => t + 1);
  };

  return (
    <div className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-muted-foreground">Round {round + 1}/{TOTAL_ROUNDS}</span>
        <span className="text-sm font-medium text-foreground">{N}-Back • Lv.{difficultyLevel}</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted mb-6">
        <div className="h-full rounded-full gradient-warm transition-all" style={{ width: `${(round / TOTAL_ROUNDS) * 100}%` }} />
      </div>

      <div className="grid grid-cols-3 gap-2 w-48 h-48 mx-auto mb-6">
        {Array.from({ length: 9 }).map((_, i) => (
          <motion.div
            key={i}
            className={`rounded-lg transition-all ${showingStimulus && currentPos === i ? 'gradient-warm shadow-warm' : 'bg-muted'}`}
            animate={showingStimulus && currentPos === i ? { scale: [1, 1.05, 1] } : {}}
          />
        ))}
      </div>

      <p className="text-center text-sm text-muted-foreground mb-4">
        Was this position the same as <strong>{N} steps ago</strong>?
      </p>

      <div className="flex gap-3">
        <button onClick={() => handleResponse(true)} disabled={responded || round < N}
          className="flex-1 py-3 rounded-xl bg-secondary text-secondary-foreground font-semibold hover:opacity-90 transition-opacity disabled:opacity-40">
          ✓ Match
        </button>
        <button onClick={() => handleResponse(false)} disabled={responded || round < N}
          className="flex-1 py-3 rounded-xl bg-accent text-accent-foreground font-semibold hover:opacity-90 transition-opacity disabled:opacity-40">
          ✗ No Match
        </button>
      </div>
    </div>
  );
}

// ========== STROOP GAME ==========
const COLORS = [
  { name: 'Red', hsl: 'hsl(0, 70%, 55%)' },
  { name: 'Blue', hsl: 'hsl(220, 70%, 55%)' },
  { name: 'Green', hsl: 'hsl(145, 60%, 45%)' },
  { name: 'Yellow', hsl: 'hsl(45, 90%, 50%)' },
];

function StroopGame({ variant, difficultyLevel, onComplete }: { variant: ExerciseVariant; difficultyLevel: number; onComplete: (score: number, accuracy: number) => void }) {
  const TOTAL = getRounds(10, difficultyLevel);
  const [round, setRound] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wordColor, setWordColor] = useState({ word: COLORS[0], color: COLORS[1] });
  const [timeLeft, setTimeLeft] = useState(0);
  const timeLimit = difficultyLevel >= 7 ? 3000 : difficultyLevel >= 4 ? 5000 : 0;

  useEffect(() => { generateRound(); }, [round]);

  useEffect(() => {
    if (timeLimit <= 0) return;
    setTimeLeft(timeLimit);
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 100) {
          handleAnswer('__timeout__');
          return 0;
        }
        return t - 100;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [round]);

  const generateRound = () => {
    const word = COLORS[Math.floor(Math.random() * COLORS.length)];
    let color = COLORS[Math.floor(Math.random() * COLORS.length)];
    if (Math.random() > 0.3) {
      while (color.name === word.name) color = COLORS[Math.floor(Math.random() * COLORS.length)];
    }
    setWordColor({ word, color });
  };

  const handleAnswer = (colorName: string) => {
    const isCorrect = colorName !== '__timeout__' && (variant.id === 'reverse'
      ? colorName === wordColor.word.name
      : colorName === wordColor.color.name);
    if (isCorrect) setCorrect(c => c + 1);
    if (round + 1 >= TOTAL) {
      const finalCorrect = correct + (isCorrect ? 1 : 0);
      const acc = Math.round((finalCorrect / TOTAL) * 100);
      onComplete(Math.min(100, Math.round(acc * 1.05)), acc);
    } else {
      setRound(r => r + 1);
    }
  };

  return (
    <div className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-muted-foreground">Round {round + 1}/{TOTAL}</span>
        <span className="text-sm font-medium text-foreground">{variant.name} • Lv.{difficultyLevel}</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted mb-2">
        <div className="h-full rounded-full gradient-coral transition-all" style={{ width: `${(round / TOTAL) * 100}%` }} />
      </div>
      {timeLimit > 0 && (
        <div className="w-full h-1 rounded-full bg-muted mb-6 overflow-hidden">
          <motion.div className="h-full bg-destructive rounded-full" style={{ width: `${(timeLeft / timeLimit) * 100}%` }} />
        </div>
      )}

      <p className="text-center text-sm text-muted-foreground mb-2">
        {variant.id === 'reverse' ? 'Read the word (ignore the color)' : 'Name the INK COLOR (ignore the word)'}
      </p>

      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center my-8">
        <span className="text-5xl font-display font-bold" style={{ color: wordColor.color.hsl }}>{wordColor.word.name}</span>
      </motion.div>

      <div className="grid grid-cols-2 gap-3">
        {COLORS.map(c => (
          <button key={c.name} onClick={() => handleAnswer(c.name)}
            className="py-3 rounded-xl font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
            style={{ backgroundColor: c.hsl }}>
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}

// ========== PATTERN GAME ==========
const SHAPES = ['●', '■', '▲', '◆', '★'];

function PatternGame({ variant, difficultyLevel, onComplete }: { variant: ExerciseVariant; difficultyLevel: number; onComplete: (score: number, accuracy: number) => void }) {
  const TOTAL = getRounds(6, difficultyLevel);
  const [round, setRound] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [pattern, setPattern] = useState<string[]>([]);
  const [options, setOptions] = useState<string[]>([]);
  const [answer, setAnswer] = useState('');

  useEffect(() => { generatePattern(); }, [round]);

  const generatePattern = () => {
    if (variant.id === 'numbers') {
      const start = Math.floor(Math.random() * 10) + 1;
      const step = Math.floor(Math.random() * (3 + difficultyLevel)) + 2;
      const len = Math.min(3 + Math.floor(difficultyLevel / 2), 7);
      const seq = Array.from({ length: len }, (_, i) => String(start + step * i));
      const ans = String(start + step * len);
      setPattern(seq);
      setAnswer(ans);
      const opts = [ans];
      while (opts.length < 4) {
        const fake = String(parseInt(ans) + (Math.floor(Math.random() * 10) - 5));
        if (!opts.includes(fake) && fake !== ans) opts.push(fake);
      }
      setOptions(opts.sort(() => Math.random() - 0.5));
    } else {
      const numShapes = Math.min(2 + Math.floor(difficultyLevel / 2), 5);
      const base = SHAPES.slice(0, numShapes);
      const seq = [...base, base[0]];
      const ans = base[1];
      setPattern(seq);
      setAnswer(ans);
      const opts = [ans, ...SHAPES.filter(s => s !== ans).slice(0, 3)];
      setOptions(opts.sort(() => Math.random() - 0.5));
    }
  };

  const handleAnswer = (selected: string) => {
    const isCorrect = selected === answer;
    if (isCorrect) setCorrect(c => c + 1);
    if (round + 1 >= TOTAL) {
      const finalCorrect = correct + (isCorrect ? 1 : 0);
      const acc = Math.round((finalCorrect / TOTAL) * 100);
      onComplete(Math.min(100, Math.round(acc * 1.05)), acc);
    } else {
      setRound(r => r + 1);
    }
  };

  return (
    <div className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-muted-foreground">Round {round + 1}/{TOTAL}</span>
        <span className="text-sm font-medium text-foreground">{variant.name} • Lv.{difficultyLevel}</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted mb-8">
        <div className="h-full rounded-full gradient-sage transition-all" style={{ width: `${(round / TOTAL) * 100}%` }} />
      </div>
      <p className="text-center text-sm text-muted-foreground mb-4">What comes next in the sequence?</p>
      <div className="flex items-center justify-center gap-4 mb-8 flex-wrap">
        {pattern.map((item, i) => (
          <motion.span key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }} className="text-3xl">{item}</motion.span>
        ))}
        <span className="text-3xl text-primary animate-pulse">?</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {options.map(opt => (
          <button key={opt} onClick={() => handleAnswer(opt)}
            className="py-4 rounded-xl bg-muted text-foreground font-bold text-xl hover:bg-accent transition-colors border border-border">
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

// ========== REACTION GAME ==========
function ReactionGame({ variant, difficultyLevel, onComplete }: { variant: ExerciseVariant; difficultyLevel: number; onComplete: (score: number, accuracy: number) => void }) {
  const TOTAL = getRounds(8, difficultyLevel);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'waiting' | 'ready' | 'go' | 'result'>('waiting');
  const [goTime, setGoTime] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [tooEarly, setTooEarly] = useState(false);

  // Higher difficulty = tighter good-time threshold
  const goodThreshold = Math.max(200, 400 - difficultyLevel * 20);

  useEffect(() => {
    if (phase === 'ready') {
      const delay = 1000 + Math.random() * (3000 - difficultyLevel * 150);
      const timer = setTimeout(() => { setGoTime(Date.now()); setPhase('go'); }, Math.max(500, delay));
      return () => clearTimeout(timer);
    }
  }, [phase]);

  const handleTap = () => {
    if (phase === 'waiting') { setPhase('ready'); setTooEarly(false); }
    else if (phase === 'ready') { setTooEarly(true); setPhase('waiting'); }
    else if (phase === 'go') {
      const reactionTime = Date.now() - goTime;
      const newTimes = [...times, reactionTime];
      setTimes(newTimes);
      if (round + 1 >= TOTAL) {
        const avg = newTimes.reduce((a, b) => a + b, 0) / newTimes.length;
        const score = Math.max(0, Math.min(100, Math.round(100 - (avg - 150) / 5)));
        onComplete(score, Math.round((newTimes.filter(t => t < goodThreshold).length / TOTAL) * 100));
      } else {
        setRound(r => r + 1);
        setPhase('waiting');
      }
    }
  };

  return (
    <div className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-muted-foreground">Round {round + 1}/{TOTAL}</span>
        <span className="text-sm font-medium text-foreground">{variant.name} • Lv.{difficultyLevel}</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted mb-6">
        <div className="h-full rounded-full gradient-sky transition-all" style={{ width: `${(round / TOTAL) * 100}%` }} />
      </div>
      <p className="text-xs text-muted-foreground mb-2 text-center">Target: under {goodThreshold}ms</p>

      <motion.button onClick={handleTap} whileTap={{ scale: 0.95 }}
        className={`w-full h-48 rounded-2xl flex flex-col items-center justify-center font-bold text-xl transition-all ${
          phase === 'waiting' ? 'bg-muted text-muted-foreground' :
          phase === 'ready' ? 'bg-destructive text-destructive-foreground' :
          'bg-secondary text-secondary-foreground'
        }`}>
        {phase === 'waiting' && !tooEarly && <span>Tap to Start</span>}
        {phase === 'waiting' && tooEarly && <span>Too early! Tap again</span>}
        {phase === 'ready' && <span>Wait for green...</span>}
        {phase === 'go' && <span>TAP NOW! ⚡</span>}
      </motion.button>

      {times.length > 0 && (
        <div className="mt-4 text-center">
          <span className="text-sm text-muted-foreground">
            Last: <strong className="text-foreground">{times[times.length - 1]}ms</strong>
            {' • '}
            Avg: <strong className="text-foreground">{Math.round(times.reduce((a, b) => a + b, 0) / times.length)}ms</strong>
          </span>
        </div>
      )}
    </div>
  );
}

// ========== TASK SWITCH GAME ==========
function TaskSwitchGame({ variant, difficultyLevel, onComplete }: { variant: ExerciseVariant; difficultyLevel: number; onComplete: (score: number, accuracy: number) => void }) {
  const TOTAL = getRounds(12, difficultyLevel);
  const switchFreq = Math.max(2, 4 - Math.floor(difficultyLevel / 3));
  const [round, setRound] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [currentNumber, setCurrentNumber] = useState(5);
  const [currentRule, setCurrentRule] = useState<'odd-even' | 'high-low'>('odd-even');

  useEffect(() => {
    const num = Math.floor(Math.random() * 8) + 1;
    setCurrentNumber(num === 5 ? 6 : num);
    if (round > 0 && round % switchFreq === 0) {
      setCurrentRule(r => r === 'odd-even' ? 'high-low' : 'odd-even');
    }
  }, [round]);

  const handleAnswer = (answer: string) => {
    let isCorrect = false;
    if (currentRule === 'odd-even') {
      isCorrect = (answer === 'odd' && currentNumber % 2 !== 0) || (answer === 'even' && currentNumber % 2 === 0);
    } else {
      isCorrect = (answer === 'high' && currentNumber > 5) || (answer === 'low' && currentNumber < 5);
    }
    if (isCorrect) setCorrect(c => c + 1);
    if (round + 1 >= TOTAL) {
      const finalCorrect = correct + (isCorrect ? 1 : 0);
      const acc = Math.round((finalCorrect / TOTAL) * 100);
      onComplete(Math.min(100, Math.round(acc * 1.05)), acc);
    } else {
      setRound(r => r + 1);
    }
  };

  return (
    <div className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-muted-foreground">Round {round + 1}/{TOTAL}</span>
        <span className="text-sm font-medium text-foreground">{variant.name} • Lv.{difficultyLevel}</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted mb-6">
        <div className="h-full rounded-full gradient-warm transition-all" style={{ width: `${(round / TOTAL) * 100}%` }} />
      </div>

      <motion.div key={currentRule} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-4 p-3 rounded-xl border-2 border-primary/30 bg-primary/5">
        <p className="text-xs font-semibold text-muted-foreground mb-1">CURRENT RULE:</p>
        <p className="text-lg font-display font-bold text-foreground">
          {currentRule === 'odd-even' ? '🔢 Odd or Even?' : '📊 High or Low? (vs 5)'}
        </p>
      </motion.div>

      <motion.div key={`${round}-${currentNumber}`} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center my-8">
        <span className="text-7xl font-display font-bold text-foreground">{currentNumber}</span>
      </motion.div>

      {currentRule === 'odd-even' ? (
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => handleAnswer('odd')} className="py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg hover:opacity-90 transition-opacity">Odd</button>
          <button onClick={() => handleAnswer('even')} className="py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg hover:opacity-90 transition-opacity">Even</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => handleAnswer('low')} className="py-4 rounded-xl bg-accent text-accent-foreground font-bold text-lg hover:opacity-90 transition-opacity">Low (&lt;5)</button>
          <button onClick={() => handleAnswer('high')} className="py-4 rounded-xl bg-secondary text-secondary-foreground font-bold text-lg hover:opacity-90 transition-opacity">High (&gt;5)</button>
        </div>
      )}
    </div>
  );
}

// ========== WORD FLUENCY GAME ==========
const WORD_PROMPTS = {
  letter: ['S', 'T', 'P', 'M', 'C', 'B', 'R', 'D', 'L', 'A'],
  category: ['Animals', 'Countries', 'Foods', 'Colors', 'Sports', 'Fruits', 'Jobs', 'Instruments'],
};

function WordFluencyGame({ variant, difficultyLevel, onComplete }: { variant: ExerciseVariant; difficultyLevel: number; onComplete: (score: number, accuracy: number) => void }) {
  const timeLimit = Math.max(15, 45 - difficultyLevel * 3);
  const targetWords = 3 + difficultyLevel;
  const [prompt] = useState(() => {
    const arr = variant.id === 'letter' ? WORD_PROMPTS.letter : WORD_PROMPTS.category;
    return arr[Math.floor(Math.random() * arr.length)];
  });
  const [input, setInput] = useState('');
  const [words, setWords] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [finished, setFinished] = useState(false);
  const wordsRef = useRef<string[]>([]);

  useEffect(() => {
    wordsRef.current = words;
  }, [words]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(interval);
          setFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (finished) {
      const count = wordsRef.current.length;
      const acc = Math.min(100, Math.round((count / targetWords) * 100));
      const score = Math.min(100, count * Math.round(80 / targetWords));
      onComplete(score, acc);
    }
  }, [finished]);

  const handleSubmit = () => {
    const word = input.trim().toLowerCase();
    if (word.length >= 2 && !words.includes(word)) {
      setWords(w => [...w, word]);
    }
    setInput('');
  };

  if (finished) return null;

  return (
    <div className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-muted-foreground">{words.length} words</span>
        <span className="text-sm font-medium text-foreground">Lv.{difficultyLevel} • {timeLeft}s</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted mb-6">
        <div className="h-full rounded-full gradient-warm transition-all" style={{ width: `${(timeLeft / timeLimit) * 100}%` }} />
      </div>

      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground mb-2">
          {variant.id === 'letter' ? 'Name words starting with:' : 'Name items in:'}
        </p>
        <span className="text-5xl font-display font-bold text-primary">{prompt}</span>
        <p className="text-xs text-muted-foreground mt-2">Target: {targetWords} words</p>
      </div>

      <form onSubmit={e => { e.preventDefault(); handleSubmit(); }} className="flex gap-2 mb-4">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a word..."
          className="flex-1 px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          autoFocus
        />
        <button type="submit" className="px-4 py-3 rounded-xl gradient-warm text-primary-foreground font-semibold">Add</button>
      </form>

      {words.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {words.map((w, i) => (
            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              {w}
            </motion.span>
          ))}
        </div>
      )}
    </div>
  );
}

// ========== ALTERNATIVE USES (CREATIVITY) GAME ==========
const ALT_USE_OBJECTS = ['Paperclip', 'Brick', 'Shoe', 'Umbrella', 'Newspaper', 'Rubber Band', 'Tin Can', 'Pencil', 'Blanket', 'Ladder'];
const WHAT_IF_PROMPTS = [
  'What if gravity reversed for 1 hour?', 'What if humans could photosynthesize?', 'What if you could pause time?',
  'What if animals could talk?', 'What if there were no mirrors?', 'What if you could only eat one food forever?',
  'What if everyone was telepathic?', 'What if the internet disappeared?',
];
const RANDOM_PAIRS = [
  ['Cloud', 'Piano'], ['Volcano', 'Library'], ['Spider', 'Telescope'], ['Ocean', 'Clock'],
  ['Forest', 'Calculator'], ['Lightning', 'Pillow'], ['Cheese', 'Spaceship'], ['Candle', 'Algorithm'],
];

function AlternativeUsesGame({ variant, difficultyLevel, onComplete }: { variant: ExerciseVariant; difficultyLevel: number; onComplete: (score: number, accuracy: number) => void }) {
  const timeLimit = Math.max(20, 60 - difficultyLevel * 4);
  const targetIdeas = 3 + Math.floor(difficultyLevel * 0.8);
  const [prompt] = useState(() => {
    if (variant.id === 'what-if') return WHAT_IF_PROMPTS[Math.floor(Math.random() * WHAT_IF_PROMPTS.length)];
    if (variant.id === 'random-connect') {
      const pair = RANDOM_PAIRS[Math.floor(Math.random() * RANDOM_PAIRS.length)];
      return `Connect: ${pair[0]} + ${pair[1]}`;
    }
    return ALT_USE_OBJECTS[Math.floor(Math.random() * ALT_USE_OBJECTS.length)];
  });
  const [input, setInput] = useState('');
  const [ideas, setIdeas] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [finished, setFinished] = useState(false);
  const ideasRef = useRef<string[]>([]);

  useEffect(() => { ideasRef.current = ideas; }, [ideas]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(interval); setFinished(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (finished) {
      const count = ideasRef.current.length;
      const lengthBonus = ideasRef.current.reduce((s, idea) => s + Math.min(idea.length / 20, 1), 0) / Math.max(count, 1);
      const acc = Math.min(100, Math.round((count / targetIdeas) * 100));
      const score = Math.min(100, Math.round(count * (70 / targetIdeas) + lengthBonus * 30));
      onComplete(score, acc);
    }
  }, [finished]);

  const handleSubmit = () => {
    const idea = input.trim();
    if (idea.length >= 3 && !ideas.includes(idea.toLowerCase())) {
      setIdeas(prev => [...prev, idea]);
    }
    setInput('');
  };

  if (finished) return null;

  return (
    <div className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-muted-foreground">{ideas.length} ideas</span>
        <span className="text-sm font-medium text-foreground">Lv.{difficultyLevel} • {timeLeft}s</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted mb-6">
        <div className="h-full rounded-full gradient-warm transition-all" style={{ width: `${(timeLeft / timeLimit) * 100}%` }} />
      </div>
      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground mb-2">
          {variant.id === 'objects' ? 'Unusual uses for:' : variant.id === 'what-if' ? 'Imagine:' : 'Create a link:'}
        </p>
        <span className="text-3xl font-display font-bold text-primary">{prompt}</span>
        <p className="text-xs text-muted-foreground mt-2">Target: {targetIdeas} ideas • Be wild & creative!</p>
      </div>
      <form onSubmit={e => { e.preventDefault(); handleSubmit(); }} className="flex gap-2 mb-4">
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type a creative idea..."
          className="flex-1 px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" autoFocus />
        <button type="submit" className="px-4 py-3 rounded-xl gradient-warm text-primary-foreground font-semibold">Add</button>
      </form>
      {ideas.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {ideas.map((idea, i) => (
            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              💡 {idea}
            </motion.span>
          ))}
        </div>
      )}
    </div>
  );
}

// ========== LATERAL THINKING GAME ==========
const LATERAL_PUZZLES = [
  {
    scenario: 'A man pushes his car to a hotel and tells the owner he\'s bankrupt. What happened?',
    options: ['He crashed his car', 'He\'s playing Monopoly', 'The hotel refused his credit card', 'He ran out of gas'],
    correct: 1,
    explanation: 'He\'s playing Monopoly! His piece landed on a hotel property he can\'t afford.',
  },
  {
    scenario: 'A woman has two sons born in the same hour of the same day of the same year, but they\'re not twins. How?',
    options: ['They\'re adopted', 'They\'re triplets', 'They have different fathers', 'Time zone difference'],
    correct: 1,
    explanation: 'They\'re triplets (or more) — two of multiple siblings born together.',
  },
  {
    scenario: 'A man walks into a restaurant and orders a glass of water. The waiter pulls out a gun. The man says "thank you" and leaves. Why?',
    options: ['The man was a criminal', 'The man had hiccups', 'It was a water gun', 'The restaurant was closing'],
    correct: 1,
    explanation: 'The man had hiccups. The shock of seeing the gun cured them — he no longer needed the water!',
  },
  {
    scenario: 'You see a boat full of people but there isn\'t a single person on board. How is this possible?',
    options: ['Everyone is swimming', 'Everyone on board is married', 'It\'s a ghost ship', 'They\'re all hiding'],
    correct: 1,
    explanation: 'Everyone on the boat is married — there\'s not a "single" person!',
  },
  {
    scenario: 'A man is looking at a photograph. Someone asks "Who is that?" He replies: "I have no brothers or sisters, but that man\'s father is my father\'s son." Who is in the photo?',
    options: ['His father', 'His son', 'Himself', 'His uncle'],
    correct: 1,
    explanation: '"My father\'s son" is himself (no siblings). So "that man\'s father is me" — it\'s a photo of his son!',
  },
  {
    scenario: 'How can you throw a ball, have it come back to you, without it bouncing off anything or anyone pulling it back?',
    options: ['Use a boomerang ball', 'Throw it straight up', 'Throw it in a curve', 'Use a magnet'],
    correct: 1,
    explanation: 'Throw it straight up! Gravity brings it back down to you.',
  },
  {
    scenario: 'A cowboy rides into town on Friday, stays for three days, and leaves on Friday. How?',
    options: ['He time traveled', 'His horse is named Friday', 'It was a leap year', 'He miscounted the days'],
    correct: 1,
    explanation: 'His horse\'s name is Friday!',
  },
  {
    scenario: 'What has cities, but no houses; forests, but no trees; and water, but no fish?',
    options: ['A video game', 'A map', 'A dream', 'A painting'],
    correct: 1,
    explanation: 'A map! It represents all these things without containing the real ones.',
  },
];

function LateralThinkingGame({ variant, difficultyLevel, onComplete }: { variant: ExerciseVariant; difficultyLevel: number; onComplete: (score: number, accuracy: number) => void }) {
  const TOTAL = getRounds(4, Math.floor(difficultyLevel / 2));
  const [puzzles] = useState(() => {
    const shuffled = [...LATERAL_PUZZLES].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, TOTAL);
  });
  const [round, setRound] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [lastAnswer, setLastAnswer] = useState<number | null>(null);

  const puzzle = puzzles[round];

  const handleAnswer = (idx: number) => {
    setLastAnswer(idx);
    if (idx === puzzle.correct) setCorrect(c => c + 1);
    setShowExplanation(true);
  };

  const nextRound = () => {
    setShowExplanation(false);
    setLastAnswer(null);
    if (round + 1 >= TOTAL) {
      const finalCorrect = correct + (lastAnswer === puzzle.correct ? 0 : 0); // already counted
      const acc = Math.round((correct / TOTAL) * 100);
      onComplete(Math.min(100, Math.round(acc * 1.1)), acc);
    } else {
      setRound(r => r + 1);
    }
  };

  return (
    <div className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-muted-foreground">Puzzle {round + 1}/{TOTAL}</span>
        <span className="text-sm font-medium text-foreground">Lv.{difficultyLevel}</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted mb-6">
        <div className="h-full rounded-full gradient-warm transition-all" style={{ width: `${((round + 1) / TOTAL) * 100}%` }} />
      </div>

      <motion.div key={round} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <p className="text-base font-medium text-foreground leading-relaxed">{puzzle.scenario}</p>

        <div className="grid gap-2">
          {puzzle.options.map((opt, i) => (
            <button key={i} onClick={() => !showExplanation && handleAnswer(i)} disabled={showExplanation}
              className={`w-full text-left p-3 rounded-xl border transition-all text-sm ${
                showExplanation
                  ? i === puzzle.correct ? 'bg-secondary/20 border-secondary text-foreground font-semibold'
                  : i === lastAnswer ? 'bg-destructive/10 border-destructive/30 text-muted-foreground' : 'bg-muted/30 border-border text-muted-foreground'
                  : 'bg-muted/50 border-border hover:border-primary/40 text-foreground'
              }`}>
              {opt}
            </button>
          ))}
        </div>

        {showExplanation && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-primary/5 border border-primary/20">
            <p className="text-sm text-foreground"><span className="font-bold">💡 Insight:</span> {puzzle.explanation}</p>
            <button onClick={nextRound}
              className="mt-3 w-full py-2 rounded-xl gradient-warm text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
              {round + 1 >= TOTAL ? 'See Results' : 'Next Puzzle →'}
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

// ========== VISUAL CREATIVITY GAME ==========
const VISUAL_SHAPES = [
  { svg: 'M 20 50 Q 50 10 80 50 Q 50 90 20 50', interpretations: ['A leaf', 'An eye', 'A fish', 'A flame'] },
  { svg: 'M 50 10 L 90 80 L 10 80 Z', interpretations: ['A mountain', 'A tent', 'A pyramid', 'An arrow pointing up'] },
  { svg: 'M 50 20 C 80 20 80 80 50 80 C 20 80 20 20 50 20 M 30 50 L 70 50', interpretations: ['A planet with rings', 'A cell dividing', 'A yin-yang in progress', 'A clock face'] },
  { svg: 'M 10 50 Q 30 10 50 50 Q 70 90 90 50', interpretations: ['A wave', 'A snake', 'Sound vibration', 'A river bend'] },
  { svg: 'M 50 10 L 90 40 L 75 85 L 25 85 L 10 40 Z', interpretations: ['A house', 'A pentagon shield', 'A gemstone', 'A starfish'] },
  { svg: 'M 20 20 L 80 20 L 80 80 M 20 50 L 60 50', interpretations: ['A shelf', 'The letter F', 'A flag', 'A diving board'] },
  { svg: 'M 50 10 Q 90 50 50 90 Q 10 50 50 10 M 30 30 L 70 70 M 70 30 L 30 70', interpretations: ['A compass', 'A no-entry sign', 'A planet with orbits', 'A dream catcher'] },
  { svg: 'M 10 80 Q 30 20 50 80 Q 70 20 90 80', interpretations: ['Mountains', 'A heartbeat', 'Ocean waves', 'A rollercoaster'] },
];

function VisualCreativityGame({ variant, difficultyLevel, onComplete }: { variant: ExerciseVariant; difficultyLevel: number; onComplete: (score: number, accuracy: number) => void }) {
  const TOTAL = getRounds(4, Math.floor(difficultyLevel / 2));
  const [shapes] = useState(() => {
    const shuffled = [...VISUAL_SHAPES].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, TOTAL);
  });
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  const shape = shapes[round];

  const handleSelect = (idx: number) => {
    setSelected(idx);
    setAnswered(true);
    // In creativity, all answers are valid — but less obvious = higher score
    // Index 3 is "most creative", index 0 is "most obvious"
    const creativity = idx === 3 ? 25 : idx === 2 ? 20 : idx === 1 ? 15 : 10;
    setScore(s => s + creativity);
  };

  const nextRound = () => {
    setAnswered(false);
    setSelected(null);
    if (round + 1 >= TOTAL) {
      const maxScore = TOTAL * 25;
      const acc = Math.round((score / maxScore) * 100);
      onComplete(Math.min(100, Math.round(acc * 1.15)), acc);
    } else {
      setRound(r => r + 1);
    }
  };

  return (
    <div className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-muted-foreground">Shape {round + 1}/{TOTAL}</span>
        <span className="text-sm font-medium text-foreground">Lv.{difficultyLevel}</span>
      </div>
      <div className="w-full h-2 rounded-full bg-muted mb-6">
        <div className="h-full rounded-full gradient-warm transition-all" style={{ width: `${((round + 1) / TOTAL) * 100}%` }} />
      </div>

      <div className="text-center mb-4">
        <p className="text-sm text-muted-foreground mb-3">What do you see in this shape?</p>
        <svg viewBox="0 0 100 100" className="w-32 h-32 mx-auto">
          <path d={shape.svg} fill="none" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <p className="text-xs text-muted-foreground mt-2 italic">Pick the most creative interpretation!</p>
      </div>

      <div className="grid gap-2">
        {shape.interpretations.map((interp, i) => (
          <button key={i} onClick={() => !answered && handleSelect(i)} disabled={answered}
            className={`w-full text-left p-3 rounded-xl border transition-all text-sm ${
              answered
                ? i === selected ? 'bg-primary/10 border-primary text-foreground font-semibold' : 'bg-muted/30 border-border text-muted-foreground'
                : 'bg-muted/50 border-border hover:border-primary/40 text-foreground'
            }`}>
            {interp}
          </button>
        ))}
      </div>

      {answered && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
          <p className="text-sm text-muted-foreground text-center mb-3">
            {selected === 3 ? '🌟 Brilliantly creative!' : selected === 2 ? '✨ Great imagination!' : selected === 1 ? '👍 Interesting perspective!' : '💭 Try thinking more outside the box!'}
          </p>
          <button onClick={nextRound}
            className="w-full py-2 rounded-xl gradient-warm text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
            {round + 1 >= TOTAL ? 'See Results' : 'Next Shape →'}
          </button>
        </motion.div>
      )}
    </div>
  );
}

// ========== FEEDBACK FORM ==========
function FeedbackForm({ exerciseId, variantId, variants, onDone, onSwitchVariant }: {
  exerciseId: string; variantId: string; variants: ExerciseVariant[];
  onDone: () => void; onSwitchVariant: (v: ExerciseVariant) => void;
}) {
  const [liked, setLiked] = useState<boolean | null>(null);
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    addFeedback({ exerciseId, variantId, liked: liked ?? true, comment });
    onDone();
  };

  const otherVariants = variants.filter(v => v.id !== variantId);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl p-8 shadow-soft border border-border">
      <h3 className="font-display text-xl font-bold text-foreground mb-4">How was this exercise?</h3>
      <div className="flex gap-3 mb-4">
        <button onClick={() => setLiked(true)}
          className={`flex-1 py-3 rounded-xl text-lg transition-all ${liked === true ? 'bg-secondary text-secondary-foreground shadow-warm' : 'bg-muted text-muted-foreground'}`}>
          👍 Enjoyed it
        </button>
        <button onClick={() => setLiked(false)}
          className={`flex-1 py-3 rounded-xl text-lg transition-all ${liked === false ? 'bg-accent text-accent-foreground shadow-warm' : 'bg-muted text-muted-foreground'}`}>
          👎 Not for me
        </button>
      </div>

      <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Any thoughts? (optional)"
        className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none h-20 text-sm" />

      {liked === false && otherVariants.length > 0 && (
        <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
          <p className="text-sm font-medium text-foreground mb-2">Try a different version:</p>
          <div className="flex gap-2 flex-wrap">
            {otherVariants.map(v => (
              <button key={v.id} onClick={() => { addFeedback({ exerciseId, variantId, liked: false, comment }); onSwitchVariant(v); }}
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
                {v.name} →
              </button>
            ))}
          </div>
        </div>
      )}

      <button onClick={handleSubmit}
        className="w-full mt-4 py-3 rounded-xl gradient-warm text-primary-foreground font-semibold shadow-warm hover:opacity-90 transition-opacity">
        Submit Feedback
      </button>
    </motion.div>
  );
}
