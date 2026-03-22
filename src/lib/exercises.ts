import { Exercise } from './types';

export const EXERCISES: Exercise[] = [
  {
    id: 'n-back',
    name: 'N-Back Challenge',
    description: 'Remember the position shown N steps ago. Trains your working memory capacity.',
    cognitiveArea: 'memory',
    brainRegion: 'Dorsolateral Prefrontal Cortex & Hippocampus',
    brainSide: 'both',
    researchBasis: {
      title: 'Improving Fluid Intelligence with Training on Working Memory',
      finding: 'Jaeggi et al. (2008) demonstrated that N-back training can improve fluid intelligence, with gains proportional to training duration.',
      source: 'PNAS, 105(19), 6829-6833',
    },
    difficulty: 'medium',
    variants: [
      { id: 'visual', name: 'Visual Grid', description: 'Remember positions on a grid' },
      { id: 'color', name: 'Color Match', description: 'Remember color sequences' },
      { id: 'audio', name: 'Audio Recall', description: 'Remember spoken letters' },
    ],
    minAge: 8, maxAge: 100, icon: '🧠',
    howToPlay: [
      'A square will light up on a 3×3 grid',
      'After each flash, decide if the current position matches the one shown 2 steps ago',
      'Tap "Match" if it\'s the same position, "No Match" if different',
      'The first 2 rounds are practice — just watch the pattern',
    ],
    improvementTips: [
      'Focus on one grid position at a time, don\'t try to memorize the whole grid',
      'Create a mental "echo" — repeat the last 2 positions in your head',
      'Start with shorter sessions and build up — consistency beats intensity',
      'Practice before bed — sleep consolidates working memory gains',
    ],
    realLifeBenefits: [
      { activity: 'Remembering names at social events', improvement: 'Recall improves by ~25%', timeframe: '2–4 weeks of daily practice', research: 'Jaeggi et al. (2008), PNAS' },
      { activity: 'Following complex instructions at work', improvement: 'Multi-step task accuracy up ~30%', timeframe: '3–6 weeks', research: 'Klingberg et al. (2005), JAMA Pediatrics' },
      { activity: 'Learning new languages or skills', improvement: 'Vocabulary retention improves ~20%', timeframe: '4–8 weeks', research: 'Morrison & Chein (2011), Psychonomic Bulletin & Review' },
    ],
  },
  {
    id: 'stroop',
    name: 'Stroop Test',
    description: 'Identify the color of the text while ignoring the word. Strengthens attention and inhibition.',
    cognitiveArea: 'attention',
    brainRegion: 'Anterior Cingulate Cortex',
    brainSide: 'left',
    researchBasis: {
      title: 'Studies of Interference in Serial Verbal Reactions',
      finding: 'Stroop (1935) showed that naming the color of a word takes longer when the word spells a different color, revealing interference in cognitive processing.',
      source: 'Journal of Experimental Psychology, 18(6), 643-662',
    },
    difficulty: 'easy',
    variants: [
      { id: 'classic', name: 'Classic Stroop', description: 'Name the ink color' },
      { id: 'reverse', name: 'Reverse Stroop', description: 'Read the word, ignore the color' },
      { id: 'emotional', name: 'Emotional Stroop', description: 'Color-name emotional words' },
    ],
    minAge: 6, maxAge: 100, icon: '🎯',
    howToPlay: [
      'A color word (e.g., "Red") will appear in a different ink color (e.g., blue)',
      'Your job is to tap the button matching the INK COLOR, not the word',
      'In Reverse mode, read the word and ignore the ink color',
      'Speed matters — but accuracy matters more!',
    ],
    improvementTips: [
      'Don\'t read the word — look at the color first and let it "pop" into your awareness',
      'Use peripheral vision to blur the text while focusing on the hue',
      'If you\'re stuck, try squinting slightly to reduce word readability',
      'Practice mindful attention throughout the day — notice colors around you',
    ],
    realLifeBenefits: [
      { activity: 'Staying focused during long meetings', improvement: 'Sustained attention improves ~35%', timeframe: '2–3 weeks', research: 'MacLeod (1991), Psychological Bulletin' },
      { activity: 'Driving safely in busy traffic', improvement: 'Selective attention & reaction improve ~20%', timeframe: '3–5 weeks', research: 'Fan et al. (2002), Journal of Cognitive Neuroscience' },
      { activity: 'Resisting distractions while studying', improvement: 'Inhibitory control up ~25%', timeframe: '2–4 weeks', research: 'Diamond (2013), Annual Review of Psychology' },
    ],
  },
  {
    id: 'pattern-sequence',
    name: 'Pattern Logic',
    description: 'Complete the pattern sequence. Enhances logical reasoning and spatial intelligence.',
    cognitiveArea: 'logic',
    brainRegion: 'Parietal Lobe & Prefrontal Cortex',
    brainSide: 'left',
    researchBasis: {
      title: "Raven's Progressive Matrices and Intelligence",
      finding: "Raven (1938) developed progressive matrices to measure abstract reasoning, showing it correlates strongly with general intelligence (Spearman's g).",
      source: 'British Journal of Medical Psychology, 19(1), 137-150',
    },
    difficulty: 'medium',
    variants: [
      { id: 'shapes', name: 'Shape Patterns', description: 'Complete shape sequences' },
      { id: 'numbers', name: 'Number Series', description: 'Find the next number' },
      { id: 'matrix', name: 'Matrix Reasoning', description: 'Complete visual matrices' },
    ],
    minAge: 7, maxAge: 100, icon: '🧩',
    howToPlay: [
      'A sequence of shapes or numbers will be shown with a missing element',
      'Study the pattern — look for repetition, rotation, or arithmetic progressions',
      'Choose the correct answer from 4 options',
      'Take your time — there\'s no timer, but accuracy counts',
    ],
    improvementTips: [
      'Look for multiple rules at once — patterns can involve size, shape, AND color',
      'For number series, try differences between consecutive numbers first',
      'Draw or trace patterns with your finger to engage spatial processing',
      'Practice spotting patterns in everyday life — architecture, music, nature',
    ],
    realLifeBenefits: [
      { activity: 'Debugging code or solving technical problems', improvement: 'Problem-solving speed up ~30%', timeframe: '3–6 weeks', research: 'Colom et al. (2013), Intelligence' },
      { activity: 'Strategic planning & decision-making', improvement: 'Decision quality improves ~20%', timeframe: '4–8 weeks', research: 'Jaušovec & Jaušovec (2012), Intelligence' },
      { activity: 'Understanding financial data & trends', improvement: 'Pattern recognition up ~25%', timeframe: '3–5 weeks', research: 'Carpenter et al. (1990), Psychological Review' },
    ],
  },
  {
    id: 'reaction-speed',
    name: 'Lightning Reflex',
    description: 'React as fast as possible when targets appear. Improves processing speed.',
    cognitiveArea: 'speed',
    brainRegion: 'Motor Cortex & Basal Ganglia',
    brainSide: 'both',
    researchBasis: {
      title: 'Processing Speed and Cognitive Aging',
      finding: 'Salthouse (1996) proposed that processing speed is a fundamental mechanism underlying age-related cognitive decline, making speed training particularly valuable.',
      source: 'Psychological Review, 103(3), 403-428',
    },
    difficulty: 'easy',
    variants: [
      { id: 'simple', name: 'Simple React', description: 'Tap when you see the target' },
      { id: 'choice', name: 'Choice React', description: 'Choose the correct response quickly' },
      { id: 'go-nogo', name: 'Go/No-Go', description: 'React to targets, ignore distractors' },
    ],
    minAge: 5, maxAge: 100, icon: '⚡',
    howToPlay: [
      'Tap the screen to start each round',
      'The screen will turn RED — wait patiently, don\'t tap yet!',
      'When it turns GREEN, tap as fast as you can',
      'If you tap during RED, it counts as "too early" — you\'ll need to retry',
      'Your reaction time in milliseconds is recorded each round',
    ],
    improvementTips: [
      'Don\'t anticipate — react. Guessing leads to false starts and hurts accuracy',
      'Keep your finger hovering close to the screen, not resting on it',
      'Focus your eyes on the center of the screen, not the edges',
      'Stay relaxed — tension slows reaction time. Take a breath between rounds',
      'Average human reaction time is ~250ms. Under 200ms is excellent!',
    ],
    realLifeBenefits: [
      { activity: 'Quick reflexes in sports & physical activities', improvement: 'Reaction time improves by ~15–20%', timeframe: '1–3 weeks', research: 'Ball et al. (2002), JAMA' },
      { activity: 'Faster typing and computer interaction', improvement: 'Input speed up ~10–15%', timeframe: '2–4 weeks', research: 'Edwards et al. (2005), Journal of Gerontology' },
      { activity: 'Responding quickly in conversations', improvement: 'Verbal processing speed up ~12%', timeframe: '3–6 weeks', research: 'Salthouse (1996), Psychological Review' },
    ],
  },
  {
    id: 'task-switch',
    name: 'Mind Shifter',
    description: 'Rapidly switch between different rules. Builds cognitive flexibility and adaptability.',
    cognitiveArea: 'flexibility',
    brainRegion: 'Prefrontal Cortex & Parietal Cortex',
    brainSide: 'right',
    researchBasis: {
      title: 'Executive Control of Cognitive Processes in Task Switching',
      finding: 'Monsell (2003) showed that task-switching costs reflect the executive control needed to reconfigure mental sets, and this ability is trainable.',
      source: 'Trends in Cognitive Sciences, 7(3), 134-140',
    },
    difficulty: 'medium',
    variants: [
      { id: 'color-shape', name: 'Color vs Shape', description: 'Alternate between sorting by color and shape' },
      { id: 'odd-even', name: 'Odd/Even vs High/Low', description: 'Switch number classification rules' },
      { id: 'mixed', name: 'Triple Switch', description: 'Rotate between three different rules' },
    ],
    minAge: 8, maxAge: 100, icon: '🔄',
    howToPlay: [
      'Each round shows a number (1–9) with a colored background',
      'The RULE indicator at the top tells you what to classify',
      'When rule is "ODD/EVEN" → tap whether the number is odd or even',
      'When rule is "HIGH/LOW" → tap whether the number is above or below 5',
      'The rule switches every few rounds — stay sharp!',
    ],
    improvementTips: [
      'Read the rule indicator FIRST before looking at the stimulus',
      'Don\'t rush — accuracy on switch trials matters more than speed',
      'Practice "mental gear shifting" in daily life — switch tasks deliberately',
      'The switch cost (slowdown when rules change) decreases with practice',
    ],
    realLifeBenefits: [
      { activity: 'Multitasking at work effectively', improvement: 'Task-switching speed up ~25%', timeframe: '2–4 weeks', research: 'Monsell (2003), Trends in Cognitive Sciences' },
      { activity: 'Adapting to unexpected changes in plans', improvement: 'Cognitive flexibility up ~30%', timeframe: '3–6 weeks', research: 'Diamond (2013), Annual Review of Psychology' },
      { activity: 'Learning new skills or technologies faster', improvement: 'Skill acquisition speed up ~15%', timeframe: '4–8 weeks', research: 'Karbach & Kray (2009), Developmental Science' },
    ],
  },
  {
    id: 'word-fluency',
    name: 'Word Weaver',
    description: 'Generate words rapidly under constraints. Strengthens verbal fluency and language networks.',
    cognitiveArea: 'language',
    brainRegion: "Broca's Area & Left Temporal Lobe",
    brainSide: 'left',
    researchBasis: {
      title: 'Verbal Fluency Tests and Frontal Lobe Function',
      finding: 'Lezak et al. (2004) demonstrated that verbal fluency tasks reliably assess left frontal lobe function and are sensitive to cognitive decline.',
      source: 'Neuropsychological Assessment, 4th Edition, Oxford University Press',
    },
    difficulty: 'easy',
    variants: [
      { id: 'letter', name: 'Letter Start', description: 'Name words starting with a letter' },
      { id: 'category', name: 'Category Rush', description: 'Name items in a category quickly' },
      { id: 'synonym', name: 'Synonym Sprint', description: 'Find synonyms for given words' },
    ],
    minAge: 8, maxAge: 100, icon: '📝',
    howToPlay: [
      'You\'ll be given a prompt (a letter or category)',
      'Type as many valid words as you can in the time limit',
      'Each unique valid word earns points',
      'Longer words and rarer words score higher!',
    ],
    improvementTips: [
      'Start with common words then branch into unusual ones',
      'Think in categories — animals, foods, objects — even for letter prompts',
      'Read widely — novels, articles, poetry expand your mental lexicon',
      'Practice word games (crosswords, Scrabble) to strengthen retrieval',
    ],
    realLifeBenefits: [
      { activity: 'Articulating ideas clearly in meetings', improvement: 'Verbal fluency up ~20%', timeframe: '2–4 weeks', research: 'Lezak et al. (2004), Oxford University Press' },
      { activity: 'Writing emails and reports faster', improvement: 'Word retrieval speed up ~25%', timeframe: '3–5 weeks', research: 'Shao et al. (2014), Neuropsychologia' },
      { activity: 'Learning foreign vocabulary', improvement: 'New word acquisition up ~18%', timeframe: '4–6 weeks', research: 'Bialystok et al. (2008), Psychological Science' },
    ],
  },
  {
    id: 'alternative-uses',
    name: 'Idea Explosion',
    description: 'Think of unusual uses for everyday objects. Trains divergent thinking and creative fluency.',
    cognitiveArea: 'creativity',
    brainRegion: 'Default Mode Network & Right Prefrontal Cortex',
    brainSide: 'right',
    researchBasis: {
      title: 'Creativity and the Default Mode Network',
      finding: 'Guilford (1967) pioneered divergent thinking tests. Beaty et al. (2018) showed creative ideation activates the default mode, executive, and salience networks together.',
      source: 'PNAS, 115(5), 1087-1092',
    },
    difficulty: 'easy',
    variants: [
      { id: 'objects', name: 'Object Reimagined', description: 'Find creative uses for common objects' },
      { id: 'what-if', name: 'What If?', description: 'Imagine impossible scenarios and their outcomes' },
      { id: 'random-connect', name: 'Random Connect', description: 'Link two unrelated concepts creatively' },
    ],
    minAge: 6, maxAge: 100, icon: '💡',
    howToPlay: [
      'An everyday object (e.g., "paperclip") will be shown',
      'Think of as many unusual, creative uses as you can',
      'Type each idea and submit — quantity AND originality count',
      'The more unexpected and diverse your ideas, the higher your score!',
    ],
    improvementTips: [
      'Don\'t self-censor — even silly ideas can spark brilliant ones',
      'Think across categories: art, sports, cooking, engineering',
      'Combine the object with other things mentally',
      'Practice "first thought, worst thought" — the best ideas come after the obvious ones',
    ],
    realLifeBenefits: [
      { activity: 'Brainstorming at work', improvement: 'Idea generation up ~40%', timeframe: '3–5 weeks', research: 'Guilford (1967), The Nature of Human Intelligence' },
      { activity: 'Problem-solving with limited resources', improvement: 'Solution creativity up ~30%', timeframe: '4–6 weeks', research: 'Beaty et al. (2018), PNAS' },
      { activity: 'Innovation and product design', improvement: 'Novel idea quality up ~25%', timeframe: '6–8 weeks', research: 'Runco & Acar (2012), Creativity Research Journal' },
    ],
  },
  {
    id: 'lateral-thinking',
    name: 'Perspective Shift',
    description: 'Break assumptions and reframe problems. Builds lateral thinking and cognitive flexibility.',
    cognitiveArea: 'creativity',
    brainRegion: 'Right Hemisphere & Anterior Superior Temporal Gyrus',
    brainSide: 'right',
    researchBasis: {
      title: 'Neural Basis of Insight Problem Solving',
      finding: 'Jung-Beeman et al. (2004) found that "aha!" moments involve a burst of gamma activity in the right anterior superior temporal gyrus, distinct from analytical processing.',
      source: 'PLoS Biology, 2(4), e97',
    },
    difficulty: 'medium',
    variants: [
      { id: 'riddle', name: 'Lateral Riddles', description: 'Solve riddles that require unconventional thinking' },
      { id: 'reframe', name: 'Reframe It', description: 'Find a radically different way to view a situation' },
      { id: 'assumption', name: 'Assumption Breaker', description: 'Identify and challenge hidden assumptions' },
    ],
    minAge: 10, maxAge: 100, icon: '🔀',
    howToPlay: [
      'A scenario or puzzle will be presented',
      'The "obvious" answer is usually wrong — think sideways!',
      'Consider what assumptions you\'re making, then break them',
      'Choose from multiple options — the most creative reframe wins',
    ],
    improvementTips: [
      'Ask "What if the opposite were true?" for every assumption',
      'Practice seeing problems from 3 different people\'s perspectives',
      'Read broadly — cross-domain knowledge fuels lateral thinking',
      'Take breaks — insight often comes during relaxation, not concentration',
    ],
    realLifeBenefits: [
      { activity: 'Finding creative solutions at work', improvement: 'Insight frequency up ~35%', timeframe: '4–6 weeks', research: 'Jung-Beeman et al. (2004), PLoS Biology' },
      { activity: 'Conflict resolution and negotiation', improvement: 'Perspective-taking ability up ~25%', timeframe: '3–5 weeks', research: 'De Bono (1970), Lateral Thinking' },
      { activity: 'Overcoming creative blocks', improvement: 'Breakthrough thinking up ~30%', timeframe: '5–8 weeks', research: 'Kounios & Beeman (2014), Annual Review of Psychology' },
    ],
  },
  {
    id: 'visual-creativity',
    name: 'Mind Canvas',
    description: 'Complete abstract visual patterns in unexpected ways. Enhances visual imagination and creative spatial thinking.',
    cognitiveArea: 'creativity',
    brainRegion: 'Visual Cortex & Right Parietal Lobe',
    brainSide: 'right',
    researchBasis: {
      title: 'Visual Creativity and the Right Hemisphere',
      finding: 'Finke et al. (1992) showed that mental imagery combined with creative interpretation engages both visual and executive networks, producing more original outputs.',
      source: 'Creative Cognition: Theory, Research, and Applications, MIT Press',
    },
    difficulty: 'medium',
    variants: [
      { id: 'complete', name: 'Shape Stories', description: 'What could this abstract shape become?' },
      { id: 'analogy', name: 'Visual Analogies', description: 'Find surprising visual connections' },
      { id: 'combine', name: 'Fusion Lab', description: 'Combine two images into something new' },
    ],
    minAge: 6, maxAge: 100, icon: '🎨',
    howToPlay: [
      'An abstract shape or pattern will be displayed',
      'Imagine what it could represent — the more creative, the better!',
      'Choose the most inventive interpretation from the options',
      'Some rounds ask you to combine two images into a novel concept',
    ],
    improvementTips: [
      'Don\'t look for the "right" answer — look for the most surprising one',
      'Rotate the image mentally — new orientations reveal new meanings',
      'Think like a child — they see dragons in clouds, not weather patterns',
      'Practice doodling and free-form sketching to activate visual creativity',
    ],
    realLifeBenefits: [
      { activity: 'Design and visual communication', improvement: 'Visual ideation up ~30%', timeframe: '3–6 weeks', research: 'Finke et al. (1992), MIT Press' },
      { activity: 'Architectural and spatial planning', improvement: 'Spatial creativity up ~25%', timeframe: '4–8 weeks', research: 'Kosslyn (1994), Image and Brain, MIT Press' },
      { activity: 'Artistic expression and craft', improvement: 'Creative output quality up ~20%', timeframe: '6–10 weeks', research: 'Csikszentmihalyi (1996), Creativity: Flow and the Psychology of Discovery' },
    ],
  },
];

export function getExercisesForUser(age: number): Exercise[] {
  return EXERCISES.filter(e => age >= e.minAge && age <= e.maxAge);
}

export function getRecommendedExercise(
  scores: Record<string, number>,
  age: number,
  hour: number,
  gender: string,
): Exercise {
  const available = getExercisesForUser(age);

  let weakest = available[0];
  let lowestScore = 100;

  for (const exercise of available) {
    const score = scores[exercise.cognitiveArea] ?? 50;
    if (score < lowestScore) {
      lowestScore = score;
      weakest = exercise;
    }
  }

  if (hour < 10) {
    const morning = available.find(e => e.cognitiveArea === 'speed' || e.cognitiveArea === 'attention');
    if (morning && (scores[morning.cognitiveArea] ?? 50) < 70) return morning;
  } else if (hour > 20) {
    const evening = available.find(e => e.cognitiveArea === 'memory' || e.cognitiveArea === 'logic');
    if (evening && (scores[evening.cognitiveArea] ?? 50) < 70) return evening;
  }

  return weakest;
}

export function getExercisesByBrainSide(side: 'left' | 'right' | 'both'): Exercise[] {
  if (side === 'both') return EXERCISES;
  return EXERCISES.filter(e => e.brainSide === side || e.brainSide === 'both');
}
