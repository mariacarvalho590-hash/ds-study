import { Button } from '@/components/ui/button';
import type { FilterPeriod } from '@/types';
import { cn } from '@/lib/utils';

interface FiltersProps {
  value: FilterPeriod;
  onChange: (value: FilterPeriod) => void;
}

const options: { value: FilterPeriod; label: string }[] = [
  { value: 'weekly', label: 'Semanal' },
  { value: 'monthly', label: 'Mensal' },
  { value: 'semesterly', label: 'Semestral' },
];

export function Filters({ value, onChange }: FiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-2">
      {options.map((option) => (
        <Button
          key={option.value}
          variant={value === option.value ? 'default' : 'ghost'}
          className={cn('rounded-xl', value !== option.value && 'text-muted-foreground')}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
