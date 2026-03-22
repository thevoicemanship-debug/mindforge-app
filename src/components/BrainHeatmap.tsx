import { useState } from 'react';
import { CognitiveArea, COGNITIVE_AREA_INFO, CognitiveScore, BrainDominance, BRAIN_SIDE_INFO } from '@/lib/types';
import { Exercise } from '@/lib/types';
import { EXERCISES } from '@/lib/exercises';
import { motion, AnimatePresence } from 'framer-motion';

interface BrainHeatmapProps {
  scores: Record<CognitiveArea, CognitiveScore>;
  onAreaClick?: (exercise: Exercise) => void;
  brainDominance?: BrainDominance;
  onTakeDominanceQuiz?: () => void;
}

function getColor(score: number): string {
  if (score === 0) return 'hsl(var(--muted))';
  if (score < 30) return 'hsl(0 60% 65%)';
  if (score < 50) return 'hsl(30 80% 60%)';
  if (score < 70) return 'hsl(45 90% 55%)';
  if (score < 85) return 'hsl(100 50% 55%)';
  return 'hsl(145 55% 50%)';
}

function getGlowIntensity(score: number): number {
  return Math.max(0.1, score / 100);
}

const BRAIN_REGIONS: { area: CognitiveArea; cx: number; cy: number; r: number }[] = [
  { area: 'logic', cx: 100, cy: 65, r: 32 },
  { area: 'attention', cx: 100, cy: 120, r: 28 },
  { area: 'memory', cx: 155, cy: 135, r: 28 },
  { area: 'speed', cx: 100, cy: 175, r: 26 },
  { area: 'flexibility', cx: 55, cy: 120, r: 24 },
  { area: 'language', cx: 50, cy: 155, r: 22 },
  { area: 'creativity', cx: 55, cy: 75, r: 24 },
];

export default function BrainHeatmap({ scores, onAreaClick, brainDominance, onTakeDominanceQuiz }: BrainHeatmapProps) {
  const [hoveredArea, setHoveredArea] = useState<CognitiveArea | null>(null);
  const [showBrain3D, setShowBrain3D] = useState(false);

  const handleAreaClick = (area: CognitiveArea) => {
    if (!onAreaClick) return;
    const exercise = EXERCISES.find(e => e.cognitiveArea === area);
    if (exercise) onAreaClick(exercise);
  };

  const hoveredInfo = hoveredArea ? COGNITIVE_AREA_INFO[hoveredArea] : null;
  const hoveredScore = hoveredArea ? scores[hoveredArea]?.score || 0 : 0;

  return (
    <div className="bg-card rounded-2xl p-6 shadow-soft border border-border overflow-hidden relative">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-bold text-foreground">Brain Performance Map</h3>
        <button
          onClick={() => setShowBrain3D(!showBrain3D)}
          className="text-xs px-2 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
        >
          {showBrain3D ? 'Hide 3D' : '🧠 3D View'}
        </button>
      </div>
      {onAreaClick && <p className="text-xs text-muted-foreground mb-2">Tap any area to start training it</p>}

      {/* Brain Dominance Badge */}
      {brainDominance && brainDominance !== 'unknown' && (
        <div className="mb-3 p-2 rounded-xl bg-muted/50 border border-border flex items-center gap-2">
          <span className="text-sm">
            {brainDominance === 'left' ? '🔬' : brainDominance === 'right' ? '🎨' : '⚖️'}
          </span>
          <div className="flex-1">
            <span className="text-xs font-semibold text-foreground">
              {brainDominance === 'left' ? 'Left-Brain Dominant' :
               brainDominance === 'right' ? 'Right-Brain Dominant' :
               'Balanced Brain'}
            </span>
          </div>
        </div>
      )}

      {brainDominance === 'unknown' && onTakeDominanceQuiz && (
        <button
          onClick={onTakeDominanceQuiz}
          className="mb-3 w-full p-2 rounded-xl bg-primary/5 border border-primary/20 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
        >
          🧠 Take Brain Dominance Quiz →
        </button>
      )}

      {/* 3D Brain popup on hover */}
      <AnimatePresence>
        {showBrain3D && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 z-20 bg-card/95 backdrop-blur-md rounded-2xl p-4 flex flex-col items-center justify-center"
          >
            <button
              onClick={() => setShowBrain3D(false)}
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground text-sm z-30"
            >✕</button>

            <h4 className="text-sm font-display font-bold text-foreground mb-3">Interactive Brain Scan</h4>

            {/* Animated 3D brain with glowing regions */}
            <div className="relative w-52 h-52 mb-4">
              {/* Brain outline with rotation animation */}
              <motion.div
                className="w-full h-full rounded-full border-2 border-border relative overflow-hidden"
                style={{
                  background: 'radial-gradient(ellipse at 40% 40%, hsl(var(--muted)) 0%, hsl(var(--background)) 70%)',
                }}
                animate={{ rotateY: [0, 15, 0, -15, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* Left hemisphere */}
                <div className="absolute left-0 top-0 w-1/2 h-full border-r border-border/50 flex flex-col items-center justify-center gap-1 p-2">
                  <span className="text-[10px] font-bold text-foreground/60 uppercase tracking-wider">Left</span>
                  {(['logic', 'attention', 'language'] as CognitiveArea[]).map(area => {
                    const score = scores[area]?.score || 0;
                    return (
                      <motion.div
                        key={area}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs cursor-pointer"
                        style={{
                          backgroundColor: getColor(score),
                          boxShadow: `0 0 ${score / 5}px ${score / 10}px ${getColor(score)}`,
                          opacity: getGlowIntensity(score) + 0.3,
                        }}
                        whileHover={{ scale: 1.3 }}
                        onClick={() => { handleAreaClick(area); setShowBrain3D(false); }}
                        animate={{ opacity: [getGlowIntensity(score) + 0.2, getGlowIntensity(score) + 0.5, getGlowIntensity(score) + 0.2] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        {COGNITIVE_AREA_INFO[area].icon}
                      </motion.div>
                    );
                  })}
                </div>

                {/* Right hemisphere */}
                <div className="absolute right-0 top-0 w-1/2 h-full flex flex-col items-center justify-center gap-1 p-2">
                  <span className="text-[10px] font-bold text-foreground/60 uppercase tracking-wider">Right</span>
                  {(['memory', 'flexibility', 'speed'] as CognitiveArea[]).map(area => {
                    const score = scores[area]?.score || 0;
                    return (
                      <motion.div
                        key={area}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs cursor-pointer"
                        style={{
                          backgroundColor: getColor(score),
                          boxShadow: `0 0 ${score / 5}px ${score / 10}px ${getColor(score)}`,
                          opacity: getGlowIntensity(score) + 0.3,
                        }}
                        whileHover={{ scale: 1.3 }}
                        onClick={() => { handleAreaClick(area); setShowBrain3D(false); }}
                        animate={{ opacity: [getGlowIntensity(score) + 0.2, getGlowIntensity(score) + 0.5, getGlowIntensity(score) + 0.2] }}
                        transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                      >
                        {COGNITIVE_AREA_INFO[area].icon}
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Scan line effect */}
              <motion.div
                className="absolute left-0 w-full h-0.5 bg-primary/40"
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              />
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Tap any region to start training • Brighter glow = higher skill
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hover tooltip */}
      <AnimatePresence>
        {hoveredInfo && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-14 left-4 right-4 z-10 bg-popover border border-border rounded-xl p-3 shadow-md"
          >
            <div className="flex items-center gap-2 mb-1">
              <span>{hoveredInfo.icon}</span>
              <span className="text-sm font-bold text-foreground">{hoveredInfo.label}</span>
              <span className="ml-auto text-xs text-muted-foreground">{hoveredScore > 0 ? `${hoveredScore}%` : 'Not tested'}</span>
            </div>
            <p className="text-xs text-muted-foreground">{hoveredInfo.description}</p>
            <p className="text-xs text-muted-foreground mt-1">🎯 {hoveredInfo.brainRegion}</p>
            <p className="text-xs mt-1 font-medium" style={{ color: BRAIN_SIDE_INFO[hoveredInfo.brainSide === 'both' ? 'left' : hoveredInfo.brainSide].color }}>
              {hoveredInfo.brainSide === 'both' ? '⚖️ Both hemispheres' : hoveredInfo.brainSide === 'left' ? '🔬 Left hemisphere' : '🎨 Right hemisphere'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brain SVG */}
      <div className="flex justify-center mb-4">
        <svg viewBox="0 0 200 240" className="w-40 h-48">
          {/* Left/Right hemisphere split */}
          <line x1="100" y1="30" x2="100" y2="230" stroke="hsl(var(--border))" strokeWidth="0.5" strokeDasharray="4 2" />
          <text x="50" y="28" textAnchor="middle" fontSize="7" fill="hsl(var(--muted-foreground))" fontWeight="600">LEFT</text>
          <text x="150" y="28" textAnchor="middle" fontSize="7" fill="hsl(var(--muted-foreground))" fontWeight="600">RIGHT</text>

          <ellipse cx="100" cy="130" rx="85" ry="100" fill="none" stroke="hsl(var(--border))" strokeWidth="2" />
          <path d="M 15 130 Q 30 60 100 35 Q 170 60 185 130" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />

          {BRAIN_REGIONS.map(({ area, cx, cy, r }) => {
            const score = scores[area]?.score || 0;
            return (
              <motion.g
                key={area}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1 }}
                onClick={() => handleAreaClick(area)}
                onMouseEnter={() => setHoveredArea(area)}
                onMouseLeave={() => setHoveredArea(null)}
                className={onAreaClick ? 'cursor-pointer' : ''}
              >
                {/* Glow effect */}
                {score > 0 && (
                  <motion.circle
                    cx={cx} cy={cy} r={r + 4}
                    fill="none"
                    stroke={getColor(score)}
                    strokeWidth="2"
                    opacity={0.3}
                    animate={{ r: [r + 2, r + 6, r + 2], opacity: [0.2, 0.4, 0.2] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
                <circle cx={cx} cy={cy} r={r} fill={getColor(score)} opacity={0.7} stroke={getColor(score)} strokeWidth="2" />
                <text x={cx} y={cy - 4} textAnchor="middle" fontSize="16">{COGNITIVE_AREA_INFO[area].icon}</text>
                <text x={cx} y={cy + 14} textAnchor="middle" fontSize="9" fill="hsl(var(--foreground))" fontWeight="600">
                  {score > 0 ? score : '—'}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>

      {/* Bars */}
      <div className="space-y-2">
        {BRAIN_REGIONS.map(({ area }) => {
          const info = COGNITIVE_AREA_INFO[area];
          const score = scores[area]?.score || 0;
          return (
            <div
              key={area}
              className={`flex items-center gap-2 ${onAreaClick ? 'cursor-pointer hover:bg-muted/50 rounded-lg px-1 -mx-1 transition-colors' : ''}`}
              onClick={() => handleAreaClick(area)}
              onMouseEnter={() => setHoveredArea(area)}
              onMouseLeave={() => setHoveredArea(null)}
            >
              <span className="text-sm flex-shrink-0 w-5">{info.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="font-medium text-foreground truncate">{info.label}</span>
                  <span className="text-muted-foreground flex-shrink-0 ml-2">{score > 0 ? `${score}%` : '—'}</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: getColor(score) }}
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
