import { Progress } from '@/components/ui/progress';

interface GoalProgressProps {
  value: number;
}

export function GoalProgress({ value }: GoalProgressProps) {
  return (
    <div className="space-y-2">
      <Progress value={value} />
      <p className="text-right text-xs text-muted-foreground">{value}% concluído</p>
    </div>
  );
}
