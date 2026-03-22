import { Streak as StreakType, Sticker } from '@/lib/types';
import { motion } from 'framer-motion';

interface StreakPanelProps {
  streak: StreakType;
  stickers: Sticker[];
}

export default function StreakPanel({ streak, stickers }: StreakPanelProps) {
  const earned = stickers.filter(s => s.earned);
  const notEarned = stickers.filter(s => !s.earned);

  return (
    <div className="space-y-4">
      {/* Streak Card */}
      <div className="bg-card rounded-2xl p-6 shadow-soft border border-border">
        <h3 className="font-display text-lg font-bold text-foreground mb-4">Your Streak</h3>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <motion.div
              className="text-4xl font-display font-bold text-gradient-warm"
              key={streak.current}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
            >
              {streak.current}
            </motion.div>
            <p className="text-sm text-muted-foreground">day streak</p>
          </div>
          <div className="h-12 w-px bg-border" />
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{streak.longest}</div>
            <p className="text-sm text-muted-foreground">best streak</p>
          </div>
          <div className="h-12 w-px bg-border" />
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{streak.weeklyCount}</div>
            <p className="text-sm text-muted-foreground">this week</p>
          </div>
        </div>

        {/* Weekly dots */}
        <div className="flex gap-2 mt-4">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
            <div key={i} className="flex-1 text-center">
              <div
                className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-medium ${
                  i < streak.weeklyCount
                    ? 'gradient-warm text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {day}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stickers */}
      <div className="bg-card rounded-2xl p-6 shadow-soft border border-border">
        <h3 className="font-display text-lg font-bold text-foreground mb-4">
          Stickers <span className="text-muted-foreground font-body text-sm font-normal">({earned.length}/{stickers.length})</span>
        </h3>
        <div className="grid grid-cols-5 gap-3">
          {stickers.map(sticker => (
            <motion.div
              key={sticker.id}
              className={`text-center p-2 rounded-xl ${
                sticker.earned ? 'bg-primary/10' : 'bg-muted opacity-40'
              }`}
              whileHover={{ scale: 1.1 }}
              title={`${sticker.name}: ${sticker.description}`}
            >
              <span className="text-2xl">{sticker.emoji}</span>
              <p className="text-xs text-muted-foreground mt-1 truncate">{sticker.name}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
