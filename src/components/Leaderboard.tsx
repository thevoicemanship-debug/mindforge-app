import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { fetchLeaderboard } from '@/lib/dbService';
import { calculateImprovementScore, getScoreHistory } from '@/lib/scoreEngine';
import { loadState } from '@/lib/store';

export default function Leaderboard() {
  const [showMetricInfo, setShowMetricInfo] = useState(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const improvement = calculateImprovementScore();
  const history = getScoreHistory();
  const state = loadState();
  const sessionCount = state.results.length;

  const phaseLabel = sessionCount <= 20 ? 'Baseline' : sessionCount <= 50 ? 'Growth' : 'Mastery';
  const phaseEmoji = sessionCount <= 20 ? '🌱' : sessionCount <= 50 ? '🚀' : '👑';

  useEffect(() => {
    fetchLeaderboard().then(data => {
      setLeaderboard(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Improvement Score Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Daily Improvement', value: improvement.daily, icon: '📈' },
          { label: 'Weekly Improvement', value: improvement.weekly, icon: '📊' },
          { label: 'Overall MFI Score', value: improvement.overall, icon: '🏆' },
        ].map(card => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl p-5 border border-border shadow-soft"
          >
            <div className="text-2xl mb-2">{card.icon}</div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{card.label}</p>
            <p className="text-3xl font-display font-bold text-foreground mt-1">
              {card.value > 0 ? '+' : ''}{card.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Phase Indicator */}
      <div className="bg-card rounded-2xl p-4 border border-border shadow-soft flex items-center gap-3">
        <span className="text-2xl">{phaseEmoji}</span>
        <div>
          <p className="text-sm font-semibold text-foreground">
            Phase: {phaseLabel} ({sessionCount} sessions)
          </p>
          <p className="text-xs text-muted-foreground">
            {sessionCount <= 20
              ? `${20 - sessionCount} more sessions to complete baseline. Scores are still calibrating.`
              : sessionCount <= 50
              ? `In growth phase — improvements are weighted normally. ${50 - sessionCount} sessions to mastery.`
              : 'Mastery phase — even small gains carry 1.8× impact on your score!'}
          </p>
        </div>
      </div>

      {/* Improvement Trend Chart */}
      {history.length > 1 && (
        <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
          <h3 className="font-display text-base font-bold text-foreground mb-4">📈 Improvement Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={history.map((h, i) => ({ session: i + 1, mfi: h.improvementScore, avg: h.cumulativeScore }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="session" label={{ value: 'Session #', position: 'bottom', offset: -5 }} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px' }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Legend />
              <Line type="monotone" dataKey="mfi" name="MFI Score" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="avg" name="Running Avg" stroke="hsl(var(--muted-foreground))" strokeWidth={1} strokeDasharray="4 4" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-bold text-foreground">🏅 Community Leaderboard</h3>
          <button
            onClick={() => setShowMetricInfo(!showMetricInfo)}
            className="text-xs text-primary font-medium hover:underline"
          >
            {showMetricInfo ? 'Hide' : 'How is this calculated?'}
          </button>
        </div>

        {showMetricInfo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-4 p-4 rounded-xl bg-muted/50 border border-border text-sm text-muted-foreground space-y-3"
          >
            <p className="font-semibold text-foreground">MindForge Improvement (MFI) Score</p>
            <p>
              The MFI measures <strong>how much you've improved</strong>, not just your raw score.
              It uses a Pareto-weighted system that accounts for your training phase:
            </p>
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <span>🌱</span>
                <div>
                  <p className="font-medium text-foreground">Baseline Phase (Sessions 1–20)</p>
                  <p>Your brain is still calibrating. Improvements are weighted at <strong>0.5×</strong>.</p>
                  <p className="text-xs italic">Example: +10 raw improvement → +5 MFI points</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span>🚀</span>
                <div>
                  <p className="font-medium text-foreground">Growth Phase (Sessions 21–50)</p>
                  <p>Rapid improvement is expected. Weighted at <strong>1.0×</strong>.</p>
                  <p className="text-xs italic">Example: +10 raw improvement → +10 MFI points</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span>👑</span>
                <div>
                  <p className="font-medium text-foreground">Mastery Phase (Sessions 50+)</p>
                  <p>Small gains at high levels are much harder. Weighted at <strong>1.8×</strong>.</p>
                  <p className="text-xs italic">Example: +5 raw improvement → +9 MFI points. This rewards persistence!</p>
                </div>
              </div>
            </div>
            <p className="text-xs border-t border-border pt-2">
              💡 <strong>Why Pareto?</strong> Research shows that 80% of early gains come quickly,
              but the remaining 20% (at mastery level) requires disproportionately more effort.
              We reward that effort.
            </p>
          </motion.div>
        )}

        {loading ? (
          <div className="text-center py-8 text-muted-foreground">Loading leaderboard...</div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-2xl mb-2">🏅</p>
            <p className="text-muted-foreground text-sm">Complete some exercises to appear on the leaderboard!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="pb-2 text-muted-foreground font-medium">#</th>
                  <th className="pb-2 text-muted-foreground font-medium">Player</th>
                  <th className="pb-2 text-muted-foreground font-medium text-right">MFI</th>
                  <th className="pb-2 text-muted-foreground font-medium text-right hidden sm:table-cell">Sessions</th>
                  <th className="pb-2 text-muted-foreground font-medium text-right hidden sm:table-cell">Phase</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map(entry => (
                  <tr
                    key={entry.name + entry.rank}
                    className={`border-b border-border/50 ${entry.isCurrentUser ? 'bg-primary/10' : ''}`}
                  >
                    <td className="py-3 font-bold text-foreground">
                      {entry.rank <= 3 ? ['🥇', '🥈', '🥉'][entry.rank - 1] : entry.rank}
                    </td>
                    <td className="py-3">
                      <span className={`font-semibold ${entry.isCurrentUser ? 'text-primary' : 'text-foreground'}`}>
                        {entry.name} {entry.isCurrentUser && '(You)'}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono font-bold text-foreground">
                      {entry.improvementScore > 0 ? '+' : ''}{entry.improvementScore}
                    </td>
                    <td className="py-3 text-right text-muted-foreground hidden sm:table-cell">{entry.sessions}</td>
                    <td className="py-3 text-right hidden sm:table-cell">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        entry.phase === 'mastery' ? 'bg-accent text-accent-foreground' :
                        entry.phase === 'growth' ? 'bg-primary/20 text-primary' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {entry.phase}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
