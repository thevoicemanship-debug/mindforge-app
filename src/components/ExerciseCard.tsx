import { Exercise, COGNITIVE_AREA_INFO } from '@/lib/types';
import { motion } from 'framer-motion';
import BrainRegionIcon from './BrainRegionIcon';

interface ExerciseCardProps {
  exercise: Exercise;
  recommended?: boolean;
  onStart: (exercise: Exercise) => void;
}

export default function ExerciseCard({ exercise, recommended, onStart }: ExerciseCardProps) {
  const info = COGNITIVE_AREA_INFO[exercise.cognitiveArea];

  return (
    <motion.div
      className={`bg-card rounded-2xl p-5 shadow-soft border transition-all cursor-pointer hover:shadow-warm group ${
        recommended ? 'border-primary ring-2 ring-primary/20' : 'border-border'
      }`}
      whileHover={{ y: -4 }}
      onClick={() => onStart(exercise)}
      layout
    >
      {recommended && (
        <div className="gradient-warm text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full w-fit mb-3">
          ✨ Recommended for you
        </div>
      )}

      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-xl ${info.gradient} flex items-center justify-center text-xl flex-shrink-0`}>
          {exercise.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-bold text-foreground text-lg">{exercise.name}</h3>
          <p className="text-sm text-muted-foreground mt-1">{exercise.description}</p>
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
              {info.label}
            </span>
            <span className="text-xs text-muted-foreground">•</span>
            <span className="text-xs text-muted-foreground">{exercise.brainRegion}</span>
          </div>
        </div>
      </div>

      {/* Brain region visualization */}
      <div className="mt-4 flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border">
        <BrainRegionIcon area={exercise.cognitiveArea} size={44} />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-foreground">Brain Region Targeted</p>
          <p className="text-xs text-muted-foreground">{exercise.brainRegion}</p>
        </div>
      </div>

      {/* Real-life benefit preview */}
      {exercise.realLifeBenefits[0] && (
        <div className="mt-3 p-3 rounded-xl bg-sage/5 border border-sage/20">
          <p className="text-xs text-foreground font-semibold">🎯 Real-life impact</p>
          <p className="text-xs text-muted-foreground mt-1">
            {exercise.realLifeBenefits[0].activity} — {exercise.realLifeBenefits[0].improvement} in {exercise.realLifeBenefits[0].timeframe}
          </p>
        </div>
      )}

      {/* Research basis */}
      <div className="mt-3 p-3 rounded-xl bg-muted/50 border border-border">
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">📚 Research: </span>
          {exercise.researchBasis.finding.slice(0, 120)}...
        </p>
        <p className="text-xs text-muted-foreground mt-1 italic">{exercise.researchBasis.source}</p>
      </div>

      <button className="w-full mt-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity group-hover:shadow-warm">
        Start Exercise →
      </button>
    </motion.div>
  );
}
