import { RISK_COLORS } from '../../utils/constants';

export default function RiskBadge({ level = 'low' }) {
  const colors = RISK_COLORS[level] || RISK_COLORS.low;
  return (
    <span className={`badge ${colors.bg} ${colors.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />
      {level.charAt(0).toUpperCase() + level.slice(1)} Risk
    </span>
  );
}
