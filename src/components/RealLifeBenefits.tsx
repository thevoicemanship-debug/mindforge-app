import { Exercise } from '@/lib/types';
import { motion } from 'framer-motion';
import BrainRegionIcon from './BrainRegionIcon';

interface RealLifeBenefitsProps {
  exercise: Exercise;
}

export default function RealLifeBenefits({ exercise }: RealLifeBenefitsProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 mb-2">
        <BrainRegionIcon area={exercise.cognitiveArea} size={36} />
        <div>
          <h4 className="font-display font-bold text-foreground text-sm">{exercise.name}</h4>
          <p className="text-xs text-muted-foreground">{exercise.brainRegion}</p>
        </div>
      </div>

      {exercise.realLifeBenefits.map((benefit, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="p-3 rounded-xl bg-muted/30 border border-border"
        >
          <p className="text-sm font-semibold text-foreground">{benefit.activity}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-xs px-2 py-0.5 rounded-full bg-sage/15 text-sage font-medium">{benefit.improvement}</span>
            <span className="text-xs text-muted-foreground">in {benefit.timeframe}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 italic">📚 {benefit.research}</p>
        </motion.div>
      ))}

      <div className="p-3 rounded-xl bg-muted/20 border border-border">
        <p className="text-xs text-muted-foreground italic">
          ⚠️ Projections are based on research averages. Actual improvements vary based on age, baseline ability, consistency, sleep quality, and individual neurology.
        </p>
      </div>
    </div>
  );
}
