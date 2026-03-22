import { CognitiveArea } from '@/lib/types';

interface BrainRegionIconProps {
  area: CognitiveArea;
  size?: number;
}

// Highlights specific brain regions based on the cognitive area
const REGION_HIGHLIGHTS: Record<CognitiveArea, { regions: { cx: number; cy: number; r: number }[]; color: string }> = {
  memory: {
    regions: [{ cx: 65, cy: 55, r: 12 }, { cx: 35, cy: 55, r: 10 }],
    color: 'hsl(260, 40%, 65%)',
  },
  attention: {
    regions: [{ cx: 50, cy: 30, r: 14 }, { cx: 50, cy: 45, r: 10 }],
    color: 'hsl(10, 70%, 60%)',
  },
  logic: {
    regions: [{ cx: 50, cy: 25, r: 14 }, { cx: 65, cy: 45, r: 10 }],
    color: 'hsl(145, 25%, 60%)',
  },
  speed: {
    regions: [{ cx: 50, cy: 55, r: 12 }, { cx: 50, cy: 70, r: 10 }],
    color: 'hsl(200, 60%, 55%)',
  },
  flexibility: {
    regions: [{ cx: 40, cy: 28, r: 12 }],
    color: 'hsl(38, 90%, 62%)',
  },
  language: {
    regions: [{ cx: 30, cy: 45, r: 10 }, { cx: 35, cy: 60, r: 9 }],
    color: 'hsl(30, 80%, 55%)',
  },
  creativity: {
    regions: [{ cx: 60, cy: 35, r: 11 }, { cx: 55, cy: 55, r: 10 }, { cx: 65, cy: 45, r: 8 }],
    color: 'hsl(320, 70%, 60%)',
  },
};

export default function BrainRegionIcon({ area, size = 48 }: BrainRegionIconProps) {
  const highlight = REGION_HIGHLIGHTS[area];

  return (
    <svg viewBox="0 0 100 90" width={size} height={size * 0.9} className="flex-shrink-0">
      {/* Brain outline */}
      <ellipse cx="50" cy="48" rx="40" ry="38" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="1.5" opacity="0.6" />
      {/* Central fissure */}
      <path d="M 50 10 Q 50 48 50 85" fill="none" stroke="hsl(var(--border))" strokeWidth="0.8" opacity="0.5" />
      {/* Top curve */}
      <path d="M 12 48 Q 20 15 50 10 Q 80 15 88 48" fill="none" stroke="hsl(var(--border))" strokeWidth="1" opacity="0.5" />

      {/* Highlighted regions */}
      {highlight.regions.map((r, i) => (
        <circle
          key={i}
          cx={r.cx}
          cy={r.cy}
          r={r.r}
          fill={highlight.color}
          opacity={0.7}
          stroke={highlight.color}
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}
