import { Badge } from '@/components/ui/badge';

interface RiskBadgeProps {
  score: number | null;
}

export function RiskBadge({ score }: RiskBadgeProps) {
  if (score === null) return null;

  const [tone, label] =
    score >= 70
      ? (['red', 'High risk'] as const)
      : score >= 40
        ? (['yellow', 'Medium risk'] as const)
        : (['green', 'Low risk'] as const);

  return (
    <Badge tone={tone}>
      {label} · {score}/100
    </Badge>
  );
}
