import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TipCategory {
  id: string;
  title: string;
  icon: string;
  tips: TipItem[];
}

interface TipItem {
  heading: string;
  bullets: string[];
  research: string;
  example?: string;
  quiz?: { question: string; options: string[]; correctIndex: number };
}

const CATEGORIES: TipCategory[] = [
  {
    id: 'diet',
    title: 'Brain-Boosting Diet',
    icon: '🥗',
    tips: [
      {
        heading: 'Omega-3 Fatty Acids',
        bullets: [
          'Fatty fish (salmon, sardines) 2–3 times/week improves memory & mood',
          'Walnuts, flaxseed, and chia seeds are plant-based alternatives',
          'Omega-3s constitute 60% of brain fat and are essential for neuronal membrane integrity',
        ],
        research: 'Gómez-Pinilla (2008), "Brain foods: the effects of nutrients on brain function", Nature Reviews Neuroscience',
        example: 'A serving of salmon (100g) provides ~2.6g of omega-3s — the daily recommended intake.',
        quiz: { question: 'Which food is richest in brain-healthy omega-3s?', options: ['Chicken breast', 'Salmon', 'White rice', 'Corn'], correctIndex: 1 },
      },
      {
        heading: 'Antioxidant-Rich Superfoods',
        bullets: [
          'Blueberries improve short-term memory by up to 20% over 12 weeks',
          'Dark chocolate (70%+) boosts blood flow to the brain',
          'Turmeric\'s curcumin crosses the blood-brain barrier and has anti-inflammatory effects',
          'Green tea\'s L-theanine enhances alpha brain wave activity for calm focus',
        ],
        research: 'Krikorian et al. (2010), "Blueberry supplementation improves memory in older adults", Journal of Agricultural and Food Chemistry',
        example: 'Adding a cup of blueberries to your morning oatmeal is an easy brain boost.',
      },
      {
        heading: 'Hydration & Brain Function',
        bullets: [
          'Even 2% dehydration impairs attention, memory, and motor coordination',
          'Aim for 8–10 glasses of water daily; more if exercising',
          'Coffee (moderate: 2–3 cups) enhances alertness, but excess disrupts sleep quality',
        ],
        research: 'Popkin et al. (2010), "Water, hydration, and health", Nutrition Reviews',
      },
    ],
  },
  {
    id: 'exercise',
    title: 'Physical Exercise',
    icon: '🏃',
    tips: [
      {
        heading: 'Aerobic Exercise & Neurogenesis',
        bullets: [
          '30 minutes of moderate aerobic exercise 5 days/week increases hippocampal volume by 2%',
          'Running, cycling, and swimming stimulate BDNF (brain-derived neurotrophic factor)',
          'BDNF promotes the growth of new neurons and strengthens existing neural pathways',
          'Benefits begin within 2 weeks and compound over months',
        ],
        research: 'Erickson et al. (2011), "Exercise training increases size of hippocampus and improves memory", PNAS',
        example: 'A brisk 30-minute walk produces measurable increases in BDNF levels within 30 minutes.',
        quiz: { question: 'Which hormone does aerobic exercise stimulate for brain growth?', options: ['Cortisol', 'BDNF', 'Insulin', 'Adrenaline'], correctIndex: 1 },
      },
      {
        heading: 'Yoga & Cognitive Flexibility',
        bullets: [
          'Regular yoga practice improves executive function and emotional regulation',
          'Yoga combines physical postures, breathing, and meditation for holistic brain benefits',
          'Even 20 minutes of yoga improves processing speed and accuracy',
        ],
        research: 'Gothe et al. (2013), "The acute effects of yoga on executive function", Journal of Physical Activity and Health',
      },
      {
        heading: 'Strength Training & Brain Health',
        bullets: [
          'Resistance training twice/week improves associative memory by 10–15%',
          'Builds white matter integrity, which speeds neural communication',
          'Particularly beneficial for adults over 50',
        ],
        research: 'Liu-Ambrose et al. (2010), "Resistance training and executive functions", Archives of Internal Medicine',
      },
    ],
  },
  {
    id: 'smoking-drinking',
    title: 'Harmful Effects',
    icon: '🚫',
    tips: [
      {
        heading: 'Smoking Damages the Brain',
        bullets: [
          'Smoking accelerates cortical thinning — losing brain tissue 2–3x faster than non-smokers',
          'Nicotine constricts blood vessels, reducing oxygen delivery to the brain by up to 20%',
          'Smokers have a 50% higher risk of developing dementia',
          'Quitting at any age begins reversing damage within weeks — neural recovery is possible',
        ],
        research: 'Karama et al. (2015), "Cigarette smoking and thinning of the brain cortex", Molecular Psychiatry',
        quiz: { question: 'How much faster does cortical thinning occur in smokers?', options: ['Same rate', '2-3x faster', '10x faster', 'No effect'], correctIndex: 1 },
      },
      {
        heading: 'Alcohol & Cognitive Decline',
        bullets: [
          'Heavy drinking (>14 units/week) shrinks the hippocampus by up to 5.8%',
          'Even moderate drinking (7–14 units/week) is associated with measurable brain atrophy',
          'Binge drinking causes acute neuronal death and impairs neurogenesis',
          'Complete abstinence shows partial hippocampal recovery after 6–12 months',
        ],
        research: 'Topiwala et al. (2017), "Moderate alcohol consumption as risk factor for adverse brain outcomes", BMJ',
      },
    ],
  },
  {
    id: 'meditation',
    title: 'Meditation & Mindfulness',
    icon: '🧘',
    tips: [
      {
        heading: 'Meditation Reshapes Your Brain',
        bullets: [
          '8 weeks of meditation increases grey matter density in the hippocampus',
          'Regular meditators show 15% thicker prefrontal cortex — the area controlling focus & decisions',
          'Just 10 minutes/day reduces amygdala reactivity (stress response) by up to 25%',
          'Meditation improves attention span by an average of 14% after 4 weeks',
        ],
        research: 'Hölzel et al. (2011), "Mindfulness practice leads to increases in regional brain gray matter density", Psychiatry Research',
        example: 'Apps like Headspace or simply sitting quietly and focusing on your breath for 10 minutes counts.',
        quiz: { question: 'How quickly can meditation change brain structure?', options: ['1 day', '8 weeks', '1 year', 'Never'], correctIndex: 1 },
      },
      {
        heading: 'Breathing Exercises for Instant Calm',
        bullets: [
          'Box breathing (4-4-4-4 pattern) activates the parasympathetic nervous system within 3 minutes',
          'Diaphragmatic breathing lowers cortisol levels by 20–30%',
          'Wim Hof breathing increases norepinephrine, improving focus and cold tolerance',
        ],
        research: 'Ma et al. (2017), "The Effect of Diaphragmatic Breathing on Attention, Negative Affect and Stress", Frontiers in Psychology',
      },
    ],
  },
  {
    id: 'stress',
    title: 'Stress Management',
    icon: '😌',
    tips: [
      {
        heading: 'Chronic Stress Shrinks Your Brain',
        bullets: [
          'Chronic cortisol exposure reduces hippocampal volume and impairs memory formation',
          'Stress hormones kill neurons in the prefrontal cortex, degrading decision-making',
          'Acute stress is beneficial (sharpens focus), but chronic stress is destructive',
          'Stress management can reverse hippocampal atrophy in 8–12 weeks',
        ],
        research: 'McEwen (2007), "Physiology and Neurobiology of Stress and Adaptation", Physiological Reviews',
      },
      {
        heading: 'Practical Stress Reduction Techniques',
        bullets: [
          'Progressive muscle relaxation: tense and release each muscle group (15 minutes)',
          'Journaling: writing about worries reduces working memory load',
          'Nature walks: 20 minutes in nature reduces cortisol by 12–16%',
          'Social laughter: increases endorphins and decreases cortisol simultaneously',
        ],
        research: 'Hunter et al. (2019), "Urban Nature Experiences Reduce Stress", Frontiers in Psychology',
        quiz: { question: 'How long of a nature walk significantly reduces cortisol?', options: ['5 minutes', '20 minutes', '2 hours', '1 full day'], correctIndex: 1 },
      },
    ],
  },
  {
    id: 'relationships',
    title: 'Social Connections',
    icon: '❤️',
    tips: [
      {
        heading: 'Happy Relationships Protect Your Brain',
        bullets: [
          'Strong social ties reduce dementia risk by 26% (Harvard Study of Adult Development, 80+ years)',
          'Loneliness increases cortisol and inflammation, accelerating cognitive decline',
          'Married or partnered individuals show 30% less cognitive decline over 10 years',
          'Quality > quantity: a few close friends matter more than many acquaintances',
        ],
        research: "Waldinger & Schulz (2010), \"What's love got to do with it?\", Journal of Personality",
        example: 'Schedule a weekly catch-up call with a close friend — it\'s brain medicine.',
      },
      {
        heading: 'The Role of Kids, Pets & Community',
        bullets: [
          'Parents who actively engage with children show enhanced cognitive flexibility',
          'Pet ownership lowers blood pressure and provides cognitive stimulation through routine',
          'Volunteering reduces depression risk by 22% and keeps the brain socially active',
          'Close friendships provide cognitive "cross-training" through diverse perspectives',
        ],
        research: 'Holt-Lunstad et al. (2010), "Social Relationships and Mortality Risk", PLOS Medicine',
      },
    ],
  },
  {
    id: 'sleep',
    title: 'Sleep & Recovery',
    icon: '😴',
    tips: [
      {
        heading: 'Sleep Is Non-Negotiable for Brain Health',
        bullets: [
          'During deep sleep, the glymphatic system clears toxic beta-amyloid proteins (linked to Alzheimer\'s)',
          '7–9 hours of sleep consolidates memories, strengthening neural pathways formed during the day',
          'Even one night of poor sleep reduces cognitive performance by 20–25%',
          'Sleep deprivation accumulates: you cannot "catch up" fully on weekends',
        ],
        research: 'Walker (2017), "Why We Sleep: Unlocking the Power of Sleep and Dreams", Scribner (Book)',
        example: 'Set a consistent bedtime alarm — sleep regularity matters more than total hours.',
        quiz: { question: 'What system cleans brain toxins during sleep?', options: ['Lymphatic', 'Glymphatic', 'Circulatory', 'Digestive'], correctIndex: 1 },
      },
      {
        heading: 'Sleep Hygiene Tips',
        bullets: [
          'No screens 1 hour before bed — blue light suppresses melatonin by up to 50%',
          'Keep bedroom temperature at 65–68°F (18–20°C) for optimal sleep architecture',
          'Caffeine has a half-life of 5–6 hours — avoid after 2 PM',
          'Magnesium supplementation (200–400mg) may improve sleep quality in deficient individuals',
        ],
        research: 'Chang et al. (2015), "Evening use of light-emitting eReaders negatively affects sleep", PNAS',
      },
    ],
  },
  {
    id: 'nature',
    title: 'Nature & Environment',
    icon: '🌿',
    tips: [
      {
        heading: 'Nature Restores Cognitive Function',
        bullets: [
          'Spending 2+ hours/week in nature improves wellbeing and cognitive performance',
          'Forest bathing (shinrin-yoku) reduces cortisol by 16% and boosts immune function',
          'Views of nature from windows improve concentration by 20%',
          'Natural sunlight regulates circadian rhythms, improving sleep and daytime alertness',
        ],
        research: 'White et al. (2019), "Spending at least 120 minutes a week in nature is associated with good health", Scientific Reports',
        quiz: { question: 'How much weekly time in nature is recommended for benefits?', options: ['30 minutes', '1 hour', '2+ hours', '8 hours'], correctIndex: 2 },
      },
      {
        heading: 'Bringing Nature Indoors',
        bullets: [
          'Indoor plants reduce stress and improve air quality (NASA Clean Air Study)',
          'Natural sounds (rain, birdsong) improve focus by masking distracting noise',
          'Even photos of nature reduce stress responses in lab settings',
        ],
        research: 'Ulrich et al. (1991), "Stress recovery during exposure to natural and urban environments", Journal of Environmental Psychology',
      },
    ],
  },
  {
    id: 'workplace',
    title: 'Work & Challenges',
    icon: '💼',
    tips: [
      {
        heading: 'Cognitive Challenges at Work Keep Your Brain Young',
        bullets: [
          'Complex work with high cognitive demands builds "cognitive reserve" — a buffer against age-related decline',
          'Learning new skills at any age creates new neural pathways (neuroplasticity)',
          'Workers with mentally stimulating jobs show 23% lower dementia risk',
          'The key is novelty + challenge: routine tasks don\'t provide the same benefit',
        ],
        research: 'Stern (2009), "Cognitive reserve", Neuropsychologia',
        example: 'Take on a project outside your expertise — the struggle of learning is the benefit.',
      },
      {
        heading: 'Active Workstyle Benefits',
        bullets: [
          'Standing desks increase blood flow to the brain by 15% compared to prolonged sitting',
          'Walking meetings improve creative thinking by 60% (Stanford study)',
          'Taking a 5-minute movement break every hour restores attention',
          'Ergonomic setups reduce physical stress, freeing cognitive resources',
        ],
        research: 'Oppezzo & Schwartz (2014), "Give your ideas some legs: The positive effect of walking on creative thinking", JEP: Learning, Memory, & Cognition',
        quiz: { question: 'By how much does walking boost creative thinking?', options: ['10%', '25%', '60%', '100%'], correctIndex: 2 },
      },
    ],
  },
];

export default function LifestyleTips({ onNavigateToMeditate }: { onNavigateToMeditate?: () => void }) {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number | null>>({});
  const [expandedTips, setExpandedTips] = useState<Record<string, boolean>>({});

  const category = CATEGORIES.find(c => c.id === activeCategory)!;

  const toggleTip = (key: string) => {
    setExpandedTips(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleQuiz = (quizKey: string, answerIndex: number) => {
    setQuizAnswers(prev => ({ ...prev, [quizKey]: answerIndex }));
  };

  return (
    <div className="bg-card rounded-2xl shadow-soft border border-border overflow-hidden">
      <div className="p-6 border-b border-border">
        <h2 className="font-display text-xl font-bold text-foreground">🌟 Lifestyle & Brain Health</h2>
        <p className="text-sm text-muted-foreground mt-1">Research-backed tips for a sharper mind</p>
      </div>

      {/* Category tabs - scrollable */}
      <div className="flex overflow-x-auto gap-1 p-3 border-b border-border scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
              activeCategory === cat.id
                ? 'gradient-warm text-primary-foreground shadow-warm'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.title}</span>
          </button>
        ))}
      </div>

      {/* Tips content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="p-6 space-y-4"
        >
          {category.tips.map((tip, idx) => {
            const tipKey = `${activeCategory}-${idx}`;
            const isExpanded = expandedTips[tipKey] !== false; // default expanded

            return (
              <div key={idx} className="rounded-xl border border-border overflow-hidden">
                <button
                  onClick={() => toggleTip(tipKey)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
                >
                  <h4 className="font-display font-bold text-foreground">{tip.heading}</h4>
                  <span className="text-muted-foreground text-lg flex-shrink-0 ml-2">
                    {isExpanded ? '−' : '+'}
                  </span>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 space-y-3">
                        <ul className="space-y-2">
                          {tip.bullets.map((bullet, bi) => (
                            <li key={bi} className="flex gap-2 text-sm text-muted-foreground">
                              <span className="text-primary mt-0.5 flex-shrink-0">•</span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>

                        {tip.example && (
                          <div className="p-3 rounded-lg bg-sage/10 border border-sage/20">
                            <p className="text-xs font-semibold text-foreground">💡 Practical Example</p>
                            <p className="text-xs text-muted-foreground mt-1">{tip.example}</p>
                          </div>
                        )}

                        <div className="p-3 rounded-lg bg-muted/50">
                          <p className="text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground">📚 Source: </span>
                            {tip.research}
                          </p>
                        </div>

                        {/* Quiz */}
                        {tip.quiz && (
                          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                            <p className="text-sm font-semibold text-foreground mb-3">🧠 Quick Quiz: {tip.quiz.question}</p>
                            <div className="grid grid-cols-2 gap-2">
                              {tip.quiz.options.map((opt, oi) => {
                                const quizKey = `${tipKey}-quiz`;
                                const answered = quizAnswers[quizKey] !== undefined;
                                const selected = quizAnswers[quizKey] === oi;
                                const isCorrect = oi === tip.quiz!.correctIndex;

                                return (
                                  <button
                                    key={oi}
                                    onClick={() => !answered && handleQuiz(quizKey, oi)}
                                    disabled={answered}
                                    className={`p-2 rounded-lg text-xs font-medium transition-all ${
                                      answered
                                        ? isCorrect
                                          ? 'bg-sage/20 text-sage border border-sage/30'
                                          : selected
                                            ? 'bg-destructive/10 text-destructive border border-destructive/30'
                                            : 'bg-muted text-muted-foreground border border-border'
                                        : 'bg-card border border-border hover:border-primary text-foreground'
                                    }`}
                                  >
                                    {opt}
                                    {answered && isCorrect && ' ✓'}
                                    {answered && selected && !isCorrect && ' ✗'}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {/* Meditation CTA */}
          {onNavigateToMeditate && (activeCategory === 'meditation' || activeCategory === 'stress') && (
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
              <h4 className="text-sm font-bold text-foreground mb-2">🕉️ Practice What You've Learned</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Try our guided VBT meditations with binaural beats to put these tips into practice.
              </p>
              <button
                onClick={onNavigateToMeditate}
                className="w-full py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-semibold shadow-warm hover:opacity-90 transition-opacity"
              >
                🕉️ Go to Meditate →
              </button>
            </div>
          )}

          {/* Disclaimer */}
          <div className="p-4 rounded-xl bg-muted/30 border border-border">
            <p className="text-xs text-muted-foreground italic">
              ⚠️ <strong>Disclaimer:</strong> The information provided is for educational purposes only and is based on published research.
              Individual results may vary significantly based on genetics, pre-existing conditions, lifestyle factors, and consistency of practice.
              Always consult with healthcare professionals before making significant changes to your diet, exercise routine, or health habits.
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
