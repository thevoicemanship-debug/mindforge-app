export type Gender = 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';

export type AgeGroup = 'child' | 'teen' | 'young-adult' | 'adult' | 'senior';

export type BrainDominance = 'left' | 'right' | 'balanced' | 'unknown';

export interface UserProfile {
  name: string;
  age: number;
  gender: Gender;
  ageGroup: AgeGroup;
  onboardingComplete: boolean;
  createdAt: string;
  email?: string;
  brainDominance: BrainDominance;
  avatarUrl?: string;
}

export type CognitiveArea =
  | 'memory'
  | 'attention'
  | 'logic'
  | 'speed'
  | 'flexibility'
  | 'language'
  | 'creativity';

export type BrainSide = 'left' | 'right';

export interface CognitiveScore {
  area: CognitiveArea;
  score: number;
  lastUpdated: string;
  history: { date: string; score: number }[];
}

export interface DifficultyLevel {
  exerciseId: string;
  level: number; // 1-10
  autoAdjust: boolean;
}

export interface RealLifeBenefit {
  activity: string;
  improvement: string;
  timeframe: string;
  research: string;
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  cognitiveArea: CognitiveArea;
  brainRegion: string;
  brainSide: BrainSide | 'both';
  researchBasis: {
    title: string;
    finding: string;
    source: string;
  };
  difficulty: 'easy' | 'medium' | 'hard';
  variants: ExerciseVariant[];
  minAge: number;
  maxAge: number;
  icon: string;
  howToPlay: string[];
  improvementTips: string[];
  realLifeBenefits: RealLifeBenefit[];
}

export interface ExerciseVariant {
  id: string;
  name: string;
  description: string;
}

export interface ExerciseResult {
  exerciseId: string;
  variantId: string;
  score: number;
  accuracy: number;
  timeSpent: number;
  date: string;
  cognitiveArea: CognitiveArea;
  difficultyLevel?: number;
}

export interface Streak {
  current: number;
  longest: number;
  lastActiveDate: string;
  weeklyCount: number;
}

export interface Sticker {
  id: string;
  name: string;
  emoji: string;
  description: string;
  earned: boolean;
  earnedDate?: string;
}

export interface ExerciseFeedback {
  exerciseId: string;
  variantId: string;
  liked: boolean;
  comment?: string;
}

export interface BrainDominanceQuestion {
  id: string;
  question: string;
  optionA: { text: string; side: BrainSide };
  optionB: { text: string; side: BrainSide };
}

export const BRAIN_DOMINANCE_QUESTIONS: BrainDominanceQuestion[] = [
  {
    id: 'q1', question: 'When solving a problem, you tend to:',
    optionA: { text: 'Break it into logical steps', side: 'left' },
    optionB: { text: 'Look at the big picture first', side: 'right' },
  },
  {
    id: 'q2', question: 'You remember people mostly by:',
    optionA: { text: 'Their name and details', side: 'left' },
    optionB: { text: 'Their face and vibe', side: 'right' },
  },
  {
    id: 'q3', question: 'When learning something new, you prefer:',
    optionA: { text: 'Reading instructions step by step', side: 'left' },
    optionB: { text: 'Jumping in and experimenting', side: 'right' },
  },
  {
    id: 'q4', question: 'In conversations, you focus more on:',
    optionA: { text: 'The exact words and facts', side: 'left' },
    optionB: { text: 'Tone, emotions, and body language', side: 'right' },
  },
  {
    id: 'q5', question: 'Your workspace is usually:',
    optionA: { text: 'Organized and structured', side: 'left' },
    optionB: { text: 'Creative chaos — you know where things are', side: 'right' },
  },
  {
    id: 'q6', question: 'When planning, you prefer:',
    optionA: { text: 'Detailed schedules and lists', side: 'left' },
    optionB: { text: 'Flexible, go-with-the-flow approach', side: 'right' },
  },
  {
    id: 'q7', question: 'You\'re naturally drawn to:',
    optionA: { text: 'Numbers, data, and analysis', side: 'left' },
    optionB: { text: 'Art, music, and creative expression', side: 'right' },
  },
  {
    id: 'q8', question: 'When making decisions, you rely on:',
    optionA: { text: 'Logic and evidence', side: 'left' },
    optionB: { text: 'Gut feeling and intuition', side: 'right' },
  },
  {
    id: 'q9', question: 'You find it easier to:',
    optionA: { text: 'Follow established procedures', side: 'left' },
    optionB: { text: 'Improvise and think on your feet', side: 'right' },
  },
  {
    id: 'q10', question: 'In a group project, you naturally:',
    optionA: { text: 'Create the plan and timeline', side: 'left' },
    optionB: { text: 'Generate ideas and inspire the team', side: 'right' },
  },
];

export const BRAIN_SIDE_INFO: Record<BrainSide, {
  label: string;
  abilities: string[];
  color: string;
}> = {
  left: {
    label: 'Left Brain',
    abilities: ['Logic & Analysis', 'Language & Speech', 'Mathematics', 'Sequential Thinking', 'Detail-Oriented'],
    color: 'hsl(var(--sky))',
  },
  right: {
    label: 'Right Brain',
    abilities: ['Creativity & Imagination', 'Spatial Awareness', 'Intuition', 'Holistic Thinking', 'Artistic Expression'],
    color: 'hsl(var(--lavender))',
  },
};

export const COGNITIVE_AREA_INFO: Record<CognitiveArea, {
  label: string;
  color: string;
  gradient: string;
  icon: string;
  description: string;
  brainRegion: string;
  brainSide: BrainSide | 'both';
}> = {
  memory: {
    label: 'Memory',
    color: 'lavender',
    gradient: 'gradient-lavender',
    icon: '🧠',
    description: 'Working memory, recall, and pattern retention',
    brainRegion: 'Hippocampus & Temporal Lobe',
    brainSide: 'both',
  },
  attention: {
    label: 'Attention',
    color: 'coral',
    gradient: 'gradient-coral',
    icon: '🎯',
    description: 'Focus, selective attention, and inhibition',
    brainRegion: 'Prefrontal Cortex & Parietal Lobe',
    brainSide: 'left',
  },
  logic: {
    label: 'Logic',
    color: 'sage',
    gradient: 'gradient-sage',
    icon: '🧩',
    description: 'Reasoning, problem-solving, and spatial awareness',
    brainRegion: 'Prefrontal Cortex & Parietal Lobe',
    brainSide: 'left',
  },
  speed: {
    label: 'Speed',
    color: 'sky',
    gradient: 'gradient-sky',
    icon: '⚡',
    description: 'Processing speed and reaction time',
    brainRegion: 'Motor Cortex & Cerebellum',
    brainSide: 'both',
  },
  flexibility: {
    label: 'Flexibility',
    color: 'warm-glow',
    gradient: 'gradient-warm',
    icon: '🔄',
    description: 'Task switching and cognitive adaptability',
    brainRegion: 'Prefrontal Cortex',
    brainSide: 'right',
  },
  language: {
    label: 'Language',
    color: 'primary',
    gradient: 'gradient-warm',
    icon: '📝',
    description: 'Verbal fluency and comprehension',
    brainRegion: "Broca's & Wernicke's Areas",
    brainSide: 'left',
  },
  creativity: {
    label: 'Creativity',
    color: 'warm-glow',
    gradient: 'gradient-warm',
    icon: '💡',
    description: 'Divergent thinking, novel perspectives, and creative problem-solving',
    brainRegion: 'Default Mode Network & Right Hemisphere',
    brainSide: 'right',
  },
};
