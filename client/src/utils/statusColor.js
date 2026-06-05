/**
 * Maps a submission status to a Badge variant and to raw chart/UI colors.
 */
export const statusToVariant = {
  ALLOWED: 'success',
  SUSPICIOUS: 'warning',
  BLOCKED: 'danger',
};

export function statusVariant(status) {
  return statusToVariant[status] || 'neutral';
}

/** Hex colors for charts (Recharts needs concrete colors). */
export const statusColors = {
  ALLOWED: '#22c55e',
  SUSPICIOUS: '#f59e0b',
  BLOCKED: '#ef4444',
};

export const chartPalette = {
  brand: '#22d3ee',
  blue: '#3b82f6',
  green: '#22c55e',
  amber: '#f59e0b',
  red: '#ef4444',
  slate: '#64748b',
};

/** Tailwind text color for a spam score (green → red). */
export function scoreColor(score) {
  if (score >= 70) return 'text-red-400';
  if (score >= 40) return 'text-amber-400';
  return 'text-emerald-400';
}

export default statusVariant;
