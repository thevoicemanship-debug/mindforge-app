import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Exercise, CognitiveArea, COGNITIVE_AREA_INFO } from '@/lib/types';
import { EXERCISES } from '@/lib/exercises';
import BrainRegionIcon from './BrainRegionIcon';

interface Goal {
  id: string;
  title: string;
  emoji: string;
  description: string;
  primaryAreas: CognitiveArea[];
  exercises: string[]; // exercise ids
  brainInsight: string;
  lifestyle: string[];
  foods: string[];
  dailyPractices: string[];
  timeframe: string;
  research: string;
}

const GOALS: Goal[] = [
  {
    id: 'stay-calm',
    title: 'Become Unshakeable Under Pressure',
    emoji: '🧘',
    description: 'Master the art of staying cool when everything around you is chaos.',
    primaryAreas: ['attention', 'flexibility'],
    exercises: ['stroop', 'task-switch'],
    brainInsight: 'The anterior cingulate cortex and prefrontal cortex regulate emotional responses. Training these areas builds resilience to stress triggers.',
    lifestyle: [
      '• Practice box breathing (4-4-4-4) during stressful moments',
      '• Do a 5-minute body scan meditation before high-pressure situations',
      '• Use the "90-second rule" — emotions peak and pass in 90 seconds',
    ],
    foods: ['🫐 Blueberries (anthocyanins reduce cortisol)', '🐟 Omega-3 rich fish (anti-inflammatory)', '🍵 L-theanine in green tea (promotes calm alertness)'],
    dailyPractices: ['Cold shower (30s) to train stress tolerance', '10 min mindfulness meditation', 'Journal 3 things you handled well today'],
    timeframe: '3–6 weeks of daily practice',
    research: 'Goldin & Gross (2010), Biological Psychiatry — Mindfulness training reduces amygdala reactivity by ~20%',
  },
  {
    id: 'perseverance',
    title: 'Build Iron-Clad Perseverance',
    emoji: '🏔️',
    description: 'Develop the grit to push through when your brain screams "give up."',
    primaryAreas: ['memory', 'attention'],
    exercises: ['n-back', 'stroop'],
    brainInsight: 'Working memory and sustained attention in the dorsolateral prefrontal cortex are key to perseverance — they keep your goals active when temptation strikes.',
    lifestyle: [
      '• Set micro-goals: break big tasks into 15-minute sprints',
      '• Use implementation intentions: "When X happens, I will Y"',
      '• Track daily wins to build momentum',
    ],
    foods: ['🥚 Eggs (choline for acetylcholine production)', '🥑 Avocado (healthy fats for sustained energy)', '🍫 Dark chocolate 85%+ (dopamine boost)'],
    dailyPractices: ['Do one hard thing before 9am', 'Practice delayed gratification with small choices', 'Review your "why" every morning'],
    timeframe: '4–8 weeks',
    research: 'Duckworth et al. (2007), Journal of Personality & Social Psychology — Grit predicts achievement beyond IQ',
  },
  {
    id: 'quick-decisions',
    title: 'Think Fast, Decide Faster',
    emoji: '⚡',
    description: 'Crush procrastination and make snap decisions with confidence.',
    primaryAreas: ['speed', 'logic'],
    exercises: ['reaction-speed', 'pattern-sequence'],
    brainInsight: 'The basal ganglia and motor cortex speed up decision circuits. Pattern recognition in the parietal lobe helps you trust your instincts.',
    lifestyle: [
      '• Use the 2-minute rule: if it takes <2 min, do it now',
      '• Practice "good enough" decisions — perfectionism kills speed',
      '• Set 60-second decision timers for low-stakes choices',
    ],
    foods: ['☕ Coffee (adenosine blocking for alertness)', '🍌 Bananas (tyrosine for dopamine)', '🥜 Walnuts (brain-shaped for a reason — DHA)'],
    dailyPractices: ['Time-box decisions: 5 min for small, 30 min for big', 'Practice rapid categorization throughout the day', 'End each day by pre-deciding tomorrow\'s first 3 actions'],
    timeframe: '2–4 weeks',
    research: 'Klein (1993), Recognition-Primed Decision Making — Experts use pattern matching, not analysis, for fast decisions',
  },
  {
    id: 'logical-decisions',
    title: 'Master the Art of Rational Thinking',
    emoji: '🧠',
    description: 'Override emotional impulses and think with crystal-clear logic.',
    primaryAreas: ['logic', 'attention'],
    exercises: ['pattern-sequence', 'stroop'],
    brainInsight: 'The prefrontal cortex inhibits the amygdala\'s emotional reactions. Strengthening this pathway is literally training your brain to think before reacting.',
    lifestyle: [
      '• Use the 10-10-10 rule: How will I feel in 10 min, 10 months, 10 years?',
      '• Write pros/cons lists to externalize reasoning',
      '• Sleep on major decisions — the brain consolidates during sleep',
    ],
    foods: ['🥦 Broccoli (vitamin K for cognitive function)', '🫒 Olive oil (polyphenols protect neural pathways)', '🍊 Citrus (vitamin C for neurotransmitter synthesis)'],
    dailyPractices: ['Practice "steel-manning" opposing views', 'Ask "What evidence would change my mind?" daily', 'Keep a decision journal — review outcomes monthly'],
    timeframe: '4–8 weeks',
    research: 'Kahneman (2011), Thinking Fast and Slow — System 2 thinking can be strengthened through deliberate practice',
  },
  {
    id: 'unbiased',
    title: 'See Through Your Own Blind Spots',
    emoji: '👁️',
    description: 'Train your brain to catch biases before they hijack your thinking.',
    primaryAreas: ['flexibility', 'logic'],
    exercises: ['task-switch', 'pattern-sequence'],
    brainInsight: 'Cognitive flexibility in the prefrontal cortex allows perspective-shifting. The more you practice switching mental frames, the harder it is for biases to stick.',
    lifestyle: [
      '• Actively seek disconfirming evidence for your beliefs',
      '• Practice perspective-taking: "How would a stranger see this?"',
      '• Use pre-mortems: "Assume this failed — why?"',
    ],
    foods: ['🫘 Legumes (B vitamins for neural flexibility)', '🍠 Sweet potato (complex carbs for sustained thinking)', '🌰 Almonds (vitamin E protects cognitive function)'],
    dailyPractices: ['Read one article from a viewpoint you disagree with', 'Practice "red team" thinking on your own ideas', 'Ask 3 people for honest feedback weekly'],
    timeframe: '6–12 weeks',
    research: 'Pronin et al. (2002), Psychological Science — Bias blind spot is universal but reducible through metacognitive training',
  },
  {
    id: 'mood-boost',
    title: 'Become Your Own Sunshine Generator',
    emoji: '☀️',
    description: 'Wire your brain for positivity and resilience against low moods.',
    primaryAreas: ['memory', 'flexibility'],
    exercises: ['n-back', 'task-switch'],
    brainInsight: 'The hippocampus stores emotional memories while the prefrontal cortex reframes them. Training both creates a "positivity bias" in your neural pathways.',
    lifestyle: [
      '• Practice gratitude: 3 specific things each night',
      '• Schedule "micro-joys" — 5-minute activities you love, 3x daily',
      '• Use behavioral activation: action creates motivation, not vice versa',
    ],
    foods: ['🍌 Bananas (tryptophan → serotonin)', '🐟 Salmon (omega-3 linked to lower depression)', '🍫 Dark chocolate (anandamide — the "bliss molecule")'],
    dailyPractices: ['Morning sunlight exposure (10 min) for serotonin', '20 min moderate exercise for endorphins', 'Connect with one person meaningfully each day'],
    timeframe: '3–6 weeks',
    research: 'Seligman et al. (2005), American Psychologist — Positive interventions increase well-being for 6+ months',
  },
  {
    id: 'positive-outlook',
    title: 'Install a Permanent Optimism Upgrade',
    emoji: '🌈',
    description: 'Rewire your default mental state from worry to wonder.',
    primaryAreas: ['attention', 'memory'],
    exercises: ['stroop', 'n-back'],
    brainInsight: 'Attentional bias training redirects your brain\'s spotlight from threats to opportunities. The reticular activating system literally filters reality based on your focus.',
    lifestyle: [
      '• Practice "mental subtraction" — imagine life without things you love',
      '• Use the ABCDE model: Adversity → Beliefs → Consequences → Dispute → Energize',
      '• Reframe setbacks as "plot twists" not "endings"',
    ],
    foods: ['🥬 Leafy greens (folate for mood regulation)', '🫐 Berries (flavonoids boost BDNF)', '🧄 Fermented foods (gut-brain axis health)'],
    dailyPractices: ['Write a "future self" letter each week', 'Practice savoring — pause and fully absorb good moments', 'End each day naming one thing you\'re looking forward to'],
    timeframe: '4–8 weeks',
    research: 'Fredrickson (2001), American Psychologist — Broaden-and-build theory: positive emotions expand cognitive repertoire',
  },
  {
    id: 'startup-founder',
    title: 'Think Like a Startup Founder',
    emoji: '🚀',
    description: 'Spot opportunities others miss, pivot fast, and turn constraints into advantages.',
    primaryAreas: ['creativity', 'speed'],
    exercises: ['alternative-uses', 'reaction-speed', 'lateral-thinking'],
    brainInsight: 'Entrepreneurial cognition relies on the default mode network for creative ideation and the executive network for rapid evaluation — training both builds a "founder\'s brain."',
    lifestyle: [
      '• Practice "10 ideas a day" — write down 10 ideas about anything each morning',
      '• Use constraint-based thinking: "How would I solve this with $0?"',
      '• Talk to one person outside your field every week for fresh perspectives',
    ],
    foods: ['☕ Coffee (adenosine blocking for alertness)', '🫐 Blueberries (BDNF boost for neuroplasticity)', '🥑 Avocado (sustained energy for long thinking sessions)'],
    dailyPractices: ['Read one page from a field you know nothing about', 'Ask "What would make this 10x better?" for one thing daily', 'Practice rapid prototyping — build something rough in 30 minutes'],
    timeframe: '4–8 weeks',
    research: 'Baron & Ensley (2006), Journal of Business Venturing — Expert entrepreneurs use pattern recognition differently from novices',
  },
  {
    id: 'break-the-box',
    title: 'Break Every Box',
    emoji: '📦💥',
    description: 'Shatter conventional thinking patterns and find solutions nobody else can see.',
    primaryAreas: ['creativity', 'flexibility'],
    exercises: ['lateral-thinking', 'task-switch', 'alternative-uses'],
    brainInsight: 'Lateral thinking activates the right anterior superior temporal gyrus — the "aha!" center. Combined with cognitive flexibility training, you build neural pathways that bypass conventional thought patterns.',
    lifestyle: [
      '• Practice "assumption audits" — list 5 assumptions about any problem, then flip each one',
      '• Use random input technique: open a dictionary, point at a word, connect it to your problem',
      '• Regularly expose yourself to art, music, and cultures different from your own',
    ],
    foods: ['🍫 Dark chocolate (theobromine enhances creative mood)', '🌰 Walnuts (DHA for neural flexibility)', '🍵 Green tea (L-theanine for relaxed alertness — ideal for creative insight)'],
    dailyPractices: ['Solve one lateral puzzle or riddle per day', 'Take a different route to work/school each day', 'Practice "reverse brainstorming" — how to make a problem worse, then invert'],
    timeframe: '3–6 weeks',
    research: 'De Bono (1970), Lateral Thinking — Systematic creativity training improves novel solution generation by 40%+',
  },
  {
    id: 'architect-impossible',
    title: 'Architect of the Impossible',
    emoji: '🏗️✨',
    description: 'Develop visionary thinking that turns imagination into reality.',
    primaryAreas: ['creativity', 'logic'],
    exercises: ['visual-creativity', 'pattern-sequence', 'alternative-uses'],
    brainInsight: 'Visionary thinking combines the default mode network\'s unconstrained imagination with the executive network\'s structured planning — like dreaming with an architect\'s precision.',
    lifestyle: [
      '• Keep an "impossible ideas" journal — write one impossible idea daily, then find one way it could work',
      '• Study how great inventions came from combining existing ideas in new ways',
      '• Practice "science fiction thinking" — imagine technology 50 years from now',
    ],
    foods: ['🐟 Salmon (omega-3 for cross-hemisphere communication)', '🥦 Broccoli (sulforaphane protects creative neural circuits)', '🍊 Citrus (vitamin C for neurotransmitter synthesis)'],
    dailyPractices: ['Sketch or describe one invention that doesn\'t exist yet', 'Practice mental simulation — walk through an imaginary building in your mind', 'Connect two unrelated fields and imagine what their intersection creates'],
    timeframe: '6–10 weeks',
    research: 'Finke et al. (1992), Creative Cognition — Structured imagination produces more inventive outputs than unconstrained brainstorming',
  },
];

interface GoalCurriculumProps {
  onStartExercise: (exercise: Exercise) => void;
  onNavigateToMeditate?: () => void;
}

export default function GoalCurriculum({ onStartExercise, onNavigateToMeditate }: GoalCurriculumProps) {
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">🎯</span>
        <h2 className="font-display text-xl font-bold text-foreground">Goal-Based Training</h2>
      </div>
      <p className="text-sm text-muted-foreground">Pick a life goal. We'll map the brain areas, exercises, and daily habits to get you there.</p>

      <AnimatePresence mode="wait">
        {!selectedGoal ? (
          <motion.div
            key="goals-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            {GOALS.map((goal, i) => (
              <motion.button
                key={goal.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedGoal(goal)}
                className="text-left p-4 rounded-2xl bg-card border border-border hover:border-primary/40 hover:shadow-warm transition-all group"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{goal.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-foreground text-sm group-hover:text-primary transition-colors">{goal.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{goal.description}</p>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {goal.primaryAreas.map(area => (
                        <span key={area} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                          {COGNITIVE_AREA_INFO[area].icon} {COGNITIVE_AREA_INFO[area].label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <GoalDetail goal={selectedGoal} onBack={() => setSelectedGoal(null)} onStartExercise={onStartExercise} onNavigateToMeditate={onNavigateToMeditate} />
        )}
      </AnimatePresence>
    </div>
  );
}

function GoalDetail({ goal, onBack, onStartExercise, onNavigateToMeditate }: { goal: Goal; onBack: () => void; onStartExercise: (exercise: Exercise) => void; onNavigateToMeditate?: () => void }) {
  const goalExercises = EXERCISES.filter(e => goal.exercises.includes(e.id));

  return (
    <motion.div
      key="goal-detail"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4"
    >
      <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
        ← Back to goals
      </button>

      {/* Header */}
      <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">{goal.emoji}</span>
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">{goal.title}</h2>
            <p className="text-sm text-muted-foreground">{goal.description}</p>
          </div>
        </div>
        <div className="flex gap-1 flex-wrap mb-3">
          {goal.primaryAreas.map(area => (
            <span key={area} className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
              {COGNITIVE_AREA_INFO[area].icon} {COGNITIVE_AREA_INFO[area].label}
            </span>
          ))}
        </div>
        <p className="text-xs text-muted-foreground italic">⏱️ Expected improvement: {goal.timeframe}</p>
      </div>

      {/* Brain mapping */}
      <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
        <h3 className="font-display text-sm font-bold text-foreground mb-2">🧠 Brain Areas Involved</h3>
        <p className="text-xs text-muted-foreground mb-3">{goal.brainInsight}</p>
        <div className="flex gap-3 justify-center">
          {goal.primaryAreas.map(area => (
            <div key={area} className="flex flex-col items-center gap-1">
              <BrainRegionIcon area={area} size={56} />
              <span className="text-xs font-medium text-foreground">{COGNITIVE_AREA_INFO[area].label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended exercises */}
      <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
        <h3 className="font-display text-sm font-bold text-foreground mb-3">🏋️ Recommended Exercises</h3>
        <div className="space-y-2">
          {goalExercises.map(ex => (
            <button
              key={ex.id}
              onClick={() => onStartExercise(ex)}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border hover:border-primary/40 hover:shadow-warm transition-all text-left"
            >
              <span className="text-xl">{ex.icon}</span>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-semibold text-foreground">{ex.name}</span>
                <p className="text-xs text-muted-foreground">{ex.description}</p>
              </div>
              <span className="text-xs text-primary font-medium">Start →</span>
            </button>
          ))}
        </div>
      </div>

      {/* Meditation recommendation */}
      {onNavigateToMeditate && (
        <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
          <h3 className="font-display text-sm font-bold text-foreground mb-2">🕉️ Recommended Meditations</h3>
          <p className="text-xs text-muted-foreground mb-3">
            {goal.primaryAreas.includes('attention') ? 'Sensory Oneness and The Third Eye Light meditations enhance focus and attention.' :
             goal.primaryAreas.includes('memory') ? 'Dream Bridge and The Hollow Reed meditations support memory consolidation during deep theta states.' :
             goal.primaryAreas.includes('flexibility') ? 'The Falling Leaf and The Golden Gap meditations improve cognitive flexibility.' :
             'Guided meditations complement your training by promoting neuroplasticity and stress reduction.'}
          </p>
          <button
            onClick={onNavigateToMeditate}
            className="w-full py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity"
          >
            🕉️ Explore Meditations →
          </button>
        </div>
      )}

      {/* Lifestyle */}
      <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
        <h3 className="font-display text-sm font-bold text-foreground mb-2">🌟 Daily Practices</h3>
        <ul className="space-y-1">
          {goal.dailyPractices.map((p, i) => (
            <li key={i} className="text-xs text-muted-foreground">• {p}</li>
          ))}
        </ul>
      </div>

      <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
        <h3 className="font-display text-sm font-bold text-foreground mb-2">🍎 Brain-Boosting Foods</h3>
        <ul className="space-y-1">
          {goal.foods.map((f, i) => (
            <li key={i} className="text-xs text-muted-foreground">{f}</li>
          ))}
        </ul>
      </div>

      <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
        <h3 className="font-display text-sm font-bold text-foreground mb-2">💡 Mindset Tips</h3>
        <ul className="space-y-1">
          {goal.lifestyle.map((t, i) => (
            <li key={i} className="text-xs text-muted-foreground">{t}</li>
          ))}
        </ul>
      </div>

      {/* Research */}
      <div className="p-4 rounded-xl bg-muted/50 border border-border">
        <p className="text-xs text-muted-foreground"><span className="font-semibold text-foreground">📚 Research: </span>{goal.research}</p>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-muted-foreground italic text-center">
        ⚠️ Results vary by individual. Improvements depend on consistency, baseline levels, lifestyle factors, and overall health. These projections are based on population-level research and may not reflect your personal experience.
      </p>
    </motion.div>
  );
}
