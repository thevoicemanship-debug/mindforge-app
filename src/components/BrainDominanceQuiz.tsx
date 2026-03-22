import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAIN_DOMINANCE_QUESTIONS, BrainDominance, BrainSide, BRAIN_SIDE_INFO } from '@/lib/types';
import { saveBrainDominance } from '@/lib/store';
import { saveBrainDominanceToDB } from '@/lib/dbService';

interface BrainDominanceQuizProps {
  onComplete: (result: BrainDominance) => void;
  onBack: () => void;
}

export default function BrainDominanceQuiz({ onComplete, onBack }: BrainDominanceQuizProps) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<BrainSide[]>([]);
  const [result, setResult] = useState<BrainDominance | null>(null);

  const q = BRAIN_DOMINANCE_QUESTIONS[current];

  const handleAnswer = (side: BrainSide) => {
    const newAnswers = [...answers, side];
    setAnswers(newAnswers);

    if (current + 1 >= BRAIN_DOMINANCE_QUESTIONS.length) {
      const leftCount = newAnswers.filter(a => a === 'left').length;
      const rightCount = newAnswers.filter(a => a === 'right').length;
      let dom: BrainDominance;
      if (leftCount > rightCount + 2) dom = 'left';
      else if (rightCount > leftCount + 2) dom = 'right';
      else dom = 'balanced';
      setResult(dom);
      saveBrainDominance(dom);
      saveBrainDominanceToDB(dom);
    } else {
      setCurrent(c => c + 1);
    }
  };

  if (result) {
    const leftPct = Math.round((answers.filter(a => a === 'left').length / answers.length) * 100);
    const rightPct = 100 - leftPct;

    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full bg-card rounded-2xl p-8 border border-border shadow-soft"
        >
          <div className="text-center mb-6">
            <motion.div
              className="text-6xl mb-4"
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
            >
              🧠
            </motion.div>
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              {result === 'left' ? '🔬 Left-Brain Dominant' :
               result === 'right' ? '🎨 Right-Brain Dominant' :
               '⚖️ Beautifully Balanced'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {result === 'left' ? 'You excel at analytical thinking, logic, and structured problem-solving.' :
               result === 'right' ? 'You thrive with creativity, intuition, and holistic perception.' :
               'You have a rare balance of analytical and creative thinking.'}
            </p>
          </div>

          {/* Visual bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs font-medium mb-1">
              <span style={{ color: BRAIN_SIDE_INFO.left.color }}>Left {leftPct}%</span>
              <span style={{ color: BRAIN_SIDE_INFO.right.color }}>Right {rightPct}%</span>
            </div>
            <div className="h-3 rounded-full bg-muted overflow-hidden flex">
              <motion.div
                className="h-full"
                style={{ backgroundColor: BRAIN_SIDE_INFO.left.color }}
                initial={{ width: 0 }}
                animate={{ width: `${leftPct}%` }}
                transition={{ duration: 1 }}
              />
              <motion.div
                className="h-full"
                style={{ backgroundColor: BRAIN_SIDE_INFO.right.color }}
                initial={{ width: 0 }}
                animate={{ width: `${rightPct}%` }}
                transition={{ duration: 1, delay: 0.3 }}
              />
            </div>
          </div>

          {/* Abilities */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {(['left', 'right'] as const).map(side => (
              <div key={side} className="p-3 rounded-xl bg-muted/50 border border-border">
                <h4 className="text-xs font-bold text-foreground mb-2" style={{ color: BRAIN_SIDE_INFO[side].color }}>
                  {BRAIN_SIDE_INFO[side].label}
                </h4>
                <ul className="space-y-1">
                  {BRAIN_SIDE_INFO[side].abilities.map(a => (
                    <li key={a} className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className={side === (result === 'balanced' ? side : result) ? 'text-primary' : 'text-muted-foreground/50'}>•</span>
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <button
            onClick={() => onComplete(result)}
            className="w-full py-3 rounded-xl gradient-warm text-primary-foreground font-semibold shadow-warm hover:opacity-90 transition-opacity"
          >
            Continue to Training →
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground mb-4">
          ← Back
        </button>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>Question {current + 1} of {BRAIN_DOMINANCE_QUESTIONS.length}</span>
            <span>{Math.round(((current) / BRAIN_DOMINANCE_QUESTIONS.length) * 100)}%</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full gradient-warm"
              animate={{ width: `${((current + 1) / BRAIN_DOMINANCE_QUESTIONS.length) * 100}%` }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="bg-card rounded-2xl p-8 border border-border shadow-soft"
          >
            <div className="text-center mb-8">
              <span className="text-4xl mb-4 block">🧠</span>
              <h2 className="text-xl font-display font-bold text-foreground">{q.question}</h2>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => handleAnswer(q.optionA.side)}
                className="w-full p-4 rounded-xl bg-muted border border-border text-left hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {q.optionA.text}
                </span>
              </button>
              <button
                onClick={() => handleAnswer(q.optionB.side)}
                className="w-full p-4 rounded-xl bg-muted border border-border text-left hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {q.optionB.text}
                </span>
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
