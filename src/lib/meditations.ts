export interface MeditationSegment {
  startMin: number;
  endMin: number;
  text: string;
}

export type BrainwaveState = 'delta' | 'theta' | 'alpha' | 'gamma';

export interface BrainwaveConfig {
  state: BrainwaveState;
  label: string;
  frequencyRange: string;
  baseFrequency: number; // Hz for binaural beat carrier
  beatFrequency: number; // Hz difference between ears
  benefit: string;
}

export const BRAINWAVE_CONFIGS: Record<BrainwaveState, BrainwaveConfig> = {
  delta: {
    state: 'delta',
    label: 'Delta',
    frequencyRange: '0.5 – 4 Hz',
    baseFrequency: 150,
    beatFrequency: 2,
    benefit: 'Deep, dreamless sleep and physical healing',
  },
  theta: {
    state: 'theta',
    label: 'Theta',
    frequencyRange: '4 – 8 Hz',
    baseFrequency: 180,
    beatFrequency: 6,
    benefit: 'Deep meditation, imagery, and intuition',
  },
  alpha: {
    state: 'alpha',
    label: 'Alpha',
    frequencyRange: '8 – 13 Hz',
    baseFrequency: 200,
    beatFrequency: 10,
    benefit: 'Relaxed focus; "Flow State"',
  },
  gamma: {
    state: 'gamma',
    label: 'Gamma',
    frequencyRange: '30 – 100 Hz',
    baseFrequency: 200,
    beatFrequency: 40,
    benefit: 'Peak concentration and "Aha!" moments',
  },
};

export interface MeditationScript {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  focus: string;
  description: string;
  quickSession: MeditationSegment[]; // 7 min
  deepDive: MeditationSegment[];    // 21 min
  tags: string[];
  defaultBrainwave: BrainwaveState;
  supportedBrainwaves: BrainwaveState[];
  ambientPrompt: string; // ElevenLabs SFX prompt for background
}

export const MEDITATIONS: MeditationScript[] = [
  {
    id: 'golden-gap',
    title: 'The Golden Gap',
    subtitle: 'The Breath',
    emoji: '✨',
    focus: 'The pause between breaths',
    description: 'Discover the silent space between inhale and exhale — the doorway to stillness.',
    tags: ['breath', 'stillness', 'beginner'],
    defaultBrainwave: 'alpha',
    supportedBrainwaves: ['alpha', 'theta'],
    ambientPrompt: 'gentle flowing river with soft birds chirping in the distance, peaceful nature ambient',
    quickSession: [
      { startMin: 0, endMin: 2, text: "Close your eyes. Don't try to breathe 'better.' Just notice the air hitting your upper lip. It's cool on the way in, warm on the way out." },
      { startMin: 2, endMin: 5, text: "Notice the 'turnaround.' Like a swing at the highest point of its arc, there is a split second where the breath isn't moving. It's not an inhale, and it's not an exhale. It's a gap. Like the silence between two musical notes. Rest in that tiny sliver of silence." },
      { startMin: 5, endMin: 7, text: "Let that gap relax your brain. You don't have to 'do' the next breath; it will happen on its own. Open your eyes." },
    ],
    deepDive: [
      { startMin: 0, endMin: 5, text: "Grounding. Feel your sit-bones pressing into the surface beneath you. Feel the air in the room — its temperature, its stillness. Let your body become heavy and rooted." },
      { startMin: 5, endMin: 12, text: "Focus on the top of the inhale. Think of a wave at the beach. Before it crashes back down, there is a moment of perfect, suspended weightlessness. Look into that moment. What is there? No thoughts, just being." },
      { startMin: 12, endMin: 18, text: "Now focus on the bottom of the exhale. The lungs are empty. For a second, you are 'empty.' Don't rush to fill back up. Sit in the quiet room of the empty breath." },
      { startMin: 18, endMin: 21, text: "Integration. The gap is your true home. The breaths are just visitors. Carry this silence with you." },
    ],
  },
  {
    id: 'hollow-reed',
    title: 'The Hollow Reed',
    subtitle: 'The Body',
    emoji: '🎋',
    focus: 'De-stressing by "emptying" the physical self',
    description: 'Become a vessel of lightness — let tension flow through you like wind through bamboo.',
    tags: ['body', 'stress-relief', 'visualization'],
    defaultBrainwave: 'alpha',
    supportedBrainwaves: ['alpha', 'theta', 'delta'],
    ambientPrompt: 'soft wind blowing through bamboo forest, gentle rustling leaves, peaceful ambient nature',
    quickSession: [
      { startMin: 0, endMin: 2, text: "Scan your body. Shoulders down. Jaw soft. Feel the weight of your clothes on your skin." },
      { startMin: 2, endMin: 5, text: "Imagine you are made of thin glass. Inside, there is no tension, no organs, no 'stuff.' You are filled only with clear, still water. Like a glass vase sitting on a table. The water doesn't 'try' to stay there; it just rests." },
      { startMin: 5, endMin: 7, text: "Any stress you feel is just a bubble in the water rising to the top and popping. You are empty and light." },
    ],
    deepDive: [
      { startMin: 0, endMin: 6, text: "Deep relaxation. Let your body become a shell. Feel each muscle group releasing — from the crown of your head down to your toes." },
      { startMin: 6, endMin: 15, text: "Visualize yourself as a hollow bamboo reed. The wind — your breath — moves through you, but it doesn't get stuck. If a thought comes — 'I need to do laundry' — let it blow through the reed and out the other side. Don't hold it." },
      { startMin: 15, endMin: 19, text: "The boundaries of your skin are blurring. Is the air inside you different from the air in the room? No. It's all one space." },
      { startMin: 19, endMin: 21, text: "Returning. You are a vessel for the universe. Gently move your fingers and toes." },
    ],
  },
  {
    id: 'sensory-oneness',
    title: 'Sensory Oneness',
    subtitle: 'The Anchor',
    emoji: '🔔',
    focus: 'Using a single sound or feeling to stop the mind',
    description: 'Merge with a single sensation until the thinker disappears.',
    tags: ['focus', 'presence', 'sensory'],
    defaultBrainwave: 'alpha',
    supportedBrainwaves: ['alpha', 'theta', 'gamma'],
    ambientPrompt: 'tibetan singing bowl resonating softly with gentle overtones, meditative drone ambient',
    quickSession: [
      { startMin: 0, endMin: 2, text: "Pick one sound in the room. The hum of the AC, a bird, or your own heartbeat." },
      { startMin: 2, endMin: 5, text: "Don't 'listen' to the sound. Try to be the sound. If it's a hum, let your whole body vibrate with that hum. If the sound stops, stay in the space where it was." },
      { startMin: 5, endMin: 7, text: "When you merge with a sensation, the 'thinker' stops. There is only the hearing." },
    ],
    deepDive: [
      { startMin: 0, endMin: 5, text: "Sensory awakening. Feel the texture of your palms resting on your knees. Notice every ridge, every warmth gradient." },
      { startMin: 5, endMin: 15, text: "Imagine a single drop of honey on your tongue. Feel the sweetness spreading without moving your mouth. Become the sweetness itself. When the mind wanders to the past or future, bring it back to that one, sharp, present-moment sensation." },
      { startMin: 15, endMin: 19, text: "Now, drop the object. Keep the 'feeling' of being intensely present. The world is a movie; you are the screen." },
      { startMin: 19, endMin: 21, text: "Carry this 'sharpness' into your next task. Open your eyes slowly." },
    ],
  },
  {
    id: 'third-eye-light',
    title: 'The Third Eye Light',
    subtitle: 'The Mind-Clearer',
    emoji: '🔮',
    focus: 'Converting mental chatter into a single point of light',
    description: 'Transform scattered thoughts into a single flame of clarity.',
    tags: ['focus', 'visualization', 'clarity'],
    defaultBrainwave: 'gamma',
    supportedBrainwaves: ['gamma', 'alpha', 'theta'],
    ambientPrompt: 'deep om chanting resonating in a temple with gentle echo, spiritual ambient drone',
    quickSession: [
      { startMin: 0, endMin: 2, text: "Close your eyes. Look at the darkness behind your lids. Don't strain, just look." },
      { startMin: 2, endMin: 5, text: "Imagine a tiny, pinpoint spark of blue light right between your eyebrows. Like a distant star in a clear night sky. If a thought comes, don't fight it — just feed it into that spark. The spark eats the thought and gets brighter." },
      { startMin: 5, endMin: 7, text: "The spark is now a steady flame. Your mind is quiet because it's watching the fire. Open your eyes." },
    ],
    deepDive: [
      { startMin: 0, endMin: 6, text: "Deep breathing. Let the body become heavy, like a stone sinking into the earth." },
      { startMin: 6, endMin: 15, text: "The spark is growing. It's now a sun inside your head. It's washing away the 'fog' of your day. Like the sun burning off the morning mist on a highway. You are the warmth, the light, and the space it shines in." },
      { startMin: 15, endMin: 21, text: "The light is no longer 'inside' or 'outside.' It's everywhere. You are the glow. Rest in this boundless luminosity." },
    ],
  },
  {
    id: 'luminous-heart',
    title: 'The Luminous Heart',
    subtitle: 'The Emotional Reset',
    emoji: '💛',
    focus: 'Shifting from thinking to feeling to heal stress',
    description: 'Let warmth radiate from your heart center to dissolve emotional tension.',
    tags: ['heart', 'emotional', 'healing'],
    defaultBrainwave: 'alpha',
    supportedBrainwaves: ['alpha', 'theta'],
    ambientPrompt: 'gentle indian veena playing slow melodic notes with soft reverb, peaceful meditative',
    quickSession: [
      { startMin: 0, endMin: 2, text: "Place a hand on your chest. Feel the physical warmth of your palm." },
      { startMin: 2, endMin: 5, text: "Imagine a soft, golden light pulsing with your heartbeat. Like a glowing ember in a fireplace. With every exhale, that warmth spreads to your shoulders, your stomach, your face." },
      { startMin: 5, endMin: 7, text: "You aren't 'thinking' love; you are 'feeling' warmth. Rest here. You are safe." },
    ],
    deepDive: [
      { startMin: 0, endMin: 6, text: "Heart-centered breathing. Inhale into the chest, exhale from the chest. Let the rhythm become natural." },
      { startMin: 6, endMin: 15, text: "The light in your heart is a lotus. It opens one petal at a time. Like a flower opening to the morning sun. Every petal represents a person or a memory that makes you smile. Let the room fill with this golden mist." },
      { startMin: 15, endMin: 21, text: "There is no 'me' and 'my heart.' There is only this vast field of kindness. Stay in the gold." },
    ],
  },
  {
    id: 'infinite-sky',
    title: 'The Infinite Sky',
    subtitle: 'The Big Picture',
    emoji: '🌌',
    focus: 'Realizing you are the space that holds your problems',
    description: 'Rise above your worries like the sky above the clouds.',
    tags: ['perspective', 'spaciousness', 'calm'],
    defaultBrainwave: 'theta',
    supportedBrainwaves: ['theta', 'alpha', 'delta'],
    ambientPrompt: 'vast open space wind ambient with distant celestial tones, cosmic peaceful atmosphere',
    quickSession: [
      { startMin: 0, endMin: 2, text: "Soften your gaze. Imagine you are looking at a perfectly clear, blue, afternoon sky." },
      { startMin: 2, endMin: 5, text: "Your worries are just clouds. Some are big and dark — deadlines. Some are small and white — chores. The sky doesn't mind the clouds. It just lets them pass. You are the sky." },
      { startMin: 5, endMin: 7, text: "Clouds come and go, but the blue sky is always there. You are the 'always there' part." },
    ],
    deepDive: [
      { startMin: 0, endMin: 6, text: "Expand your awareness. Feel the room around you. Feel the building. The city. The continent." },
      { startMin: 6, endMin: 15, text: "Go higher. Above the clouds. Above the atmosphere. You are the black, silent, infinite space of the universe. Like an astronaut floating with no tether. Total peace. Total silence." },
      { startMin: 15, endMin: 21, text: "The universe isn't 'out there.' It's the space inside your own mind. You are the container of everything." },
    ],
  },
  {
    id: 'falling-leaf',
    title: 'The Falling Leaf',
    subtitle: 'Letting Go',
    emoji: '🍂',
    focus: 'Stopping the effort of living for a moment',
    description: 'Surrender control and let gravity hold you in perfect peace.',
    tags: ['surrender', 'relaxation', 'trust'],
    defaultBrainwave: 'delta',
    supportedBrainwaves: ['delta', 'theta'],
    ambientPrompt: 'gentle rain falling on leaves in a quiet forest, soft distant thunder, peaceful nature ambient',
    quickSession: [
      { startMin: 0, endMin: 2, text: "Exhale with a sigh. Let your shoulders drop an inch." },
      { startMin: 2, endMin: 5, text: "Imagine you are a leaf that just let go of a branch. You aren't 'flying' — you're just falling. You have no steering wheel. You have no brakes. Let gravity take you. Let the floor catch you." },
      { startMin: 5, endMin: 7, text: "Trust the ground. Trust the air. You don't have to hold yourself up anymore." },
    ],
    deepDive: [
      { startMin: 0, endMin: 8, text: "Progressive relaxation. Drop the jaw. Drop the tongue. Drop the thoughts. Let each part of your body release into the surface beneath you." },
      { startMin: 8, endMin: 16, text: "Imagine you are drifting down to the bottom of a deep, clear lake. Like a coin spinning slowly through blue water. The deeper you go, the quieter it gets. The 'pressure' of life is gone." },
      { startMin: 16, endMin: 21, text: "Lay on the bottom of the lake. The water holds you. The silence heals you." },
    ],
  },
  {
    id: 'dream-bridge',
    title: 'The Dream Bridge',
    subtitle: 'The Ethereal',
    emoji: '🌙',
    focus: 'Staying aware while the body falls asleep',
    description: 'Walk the bridge between waking and dreaming — pure conscious rest.',
    tags: ['sleep', 'lucid', 'awareness'],
    defaultBrainwave: 'theta',
    supportedBrainwaves: ['theta', 'delta'],
    ambientPrompt: 'soft night crickets with gentle wind chimes and distant owl hooting, dreamy nocturnal ambient',
    quickSession: [
      { startMin: 0, endMin: 3, text: "Lay perfectly still. Tell your body: 'It's okay to sleep, but I will stay awake.'" },
      { startMin: 3, endMin: 7, text: "Watch the patterns of light on the back of your eyelids. Like oil on water or swirling smoke. Don't try to name them. Just watch the show. You are the witness on the bridge." },
    ],
    deepDive: [
      { startMin: 0, endMin: 7, text: "Body-sleep induction. Feel your legs go numb. Your arms disappear. Let the heaviness wash over you in waves." },
      { startMin: 7, endMin: 17, text: "You are hovering in the 'gap' between waking and dreaming. Like the moment right before you fall off a cliff in a dream, but you don't fall. You just float. You are conscious, but the 'world' is gone." },
      { startMin: 17, endMin: 21, text: "This is the state of pure potential. From here, you can create anything." },
    ],
  },
  {
    id: 'universal-pulse',
    title: 'The Universal Pulse',
    subtitle: 'Unity',
    emoji: '💫',
    focus: 'Ending loneliness by feeling the rhythm of life',
    description: 'Sync with the heartbeat of existence — you are part of the cosmic rhythm.',
    tags: ['connection', 'rhythm', 'unity'],
    defaultBrainwave: 'theta',
    supportedBrainwaves: ['theta', 'alpha', 'gamma'],
    ambientPrompt: 'deep rhythmic heartbeat with gentle ocean waves in background, primal ambient pulse',
    quickSession: [
      { startMin: 0, endMin: 3, text: "Feel your pulse in your wrist or neck. Thump-thump. Thump-thump." },
      { startMin: 3, endMin: 7, text: "Every living thing has a pulse. The trees 'pulse' with sap. The ocean 'pulses' with tides. Like a giant orchestra playing one single note. You are part of the rhythm. You aren't alone; you're in the band." },
    ],
    deepDive: [
      { startMin: 0, endMin: 6, text: "Rhythmic breathing. Inhale 4 counts, hold 4, exhale 4. Let the rhythm become automatic." },
      { startMin: 6, endMin: 15, text: "Expand that pulse. Feel the vibration of the earth beneath you. Imagine the atoms in your chair are vibrating at the same speed as your heart. Everything is humming. One single, golden vibration." },
      { startMin: 15, endMin: 21, text: "The hum is you. The pulse is you. You are the music of the spheres." },
    ],
  },
  {
    id: 'sound-of-silence',
    title: 'The Sound of Silence',
    subtitle: 'The Vibration',
    emoji: '🕉️',
    focus: 'Using internal sound to dissolve the ego',
    description: 'Hum into silence — and discover the silence is louder than any sound.',
    tags: ['sound', 'vibration', 'transcendence'],
    defaultBrainwave: 'gamma',
    supportedBrainwaves: ['gamma', 'theta', 'alpha'],
    ambientPrompt: 'deep resonant om drone with sitar harmonics fading into silence, spiritual vibration ambient',
    quickSession: [
      { startMin: 0, endMin: 3, text: "Hum a low 'Mmm' until your breath runs out. Repeat three times. Feel the vibration in your chest, throat, and skull." },
      { startMin: 3, endMin: 7, text: "Now stop humming physically. Hear the 'echo' of the hum in your mind. Like the ringing of a bell that has already been struck. Follow that dying sound into the silence." },
    ],
    deepDive: [
      { startMin: 0, endMin: 6, text: "Use the 'A-U-M' sound. Feel 'A' in the belly, 'U' in the chest, 'M' in the head. Let the vibration travel through your entire being." },
      { startMin: 6, endMin: 15, text: "Listen to the 'soundless sound.' The high-pitched frequency of your own nervous system. Like the static on an old radio when it's between stations. Dive into that white noise." },
      { startMin: 15, endMin: 21, text: "The silence is not empty. It is full of everything. Rest in the roar of the silence." },
    ],
  },
];
