import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, isValid, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value?: string | Date | null, pattern = 'dd/MM/yyyy') {
  if (!value) return '—';

  const date = typeof value === 'string' ? parseISO(value) : value;
  if (!isValid(date)) return '—';

  return format(date, pattern, { locale: ptBR });
}

export function formatDateTime(value?: string | null) {
  return formatDate(value, 'dd/MM/yyyy HH:mm');
}

export function getInitials(name?: string | null) {
  if (!name) return 'DS';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function minutesToHoursLabel(minutes?: number | null) {
  if (!minutes) return '0h';
  const hours = minutes / 60;
  return `${hours.toFixed(hours % 1 === 0 ? 0 : 1)}h`;
}

export function percentage(current: number, target: number) {
  if (!target) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}
