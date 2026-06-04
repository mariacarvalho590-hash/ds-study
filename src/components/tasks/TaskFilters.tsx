import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { Subject, TaskPriority, TaskStatus } from '@/types';

export interface TaskFilterState {
  search: string;
  subjectId: string;
  priority: '' | TaskPriority;
  status: '' | TaskStatus;
  dueDate: string;
}

interface TaskFiltersProps {
  subjects: Subject[];
  filters: TaskFilterState;
  onChange: (filters: TaskFilterState) => void;
}

export function TaskFilters({ subjects, filters, onChange }: TaskFiltersProps) {
  return (
    <div className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-5">
      <div className="relative md:col-span-2">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar tarefa..."
          className="pl-9"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
        />
      </div>

      <Select value={filters.subjectId} onChange={(event) => onChange({ ...filters, subjectId: event.target.value })}>
        <option value="">Todas as matérias</option>
        {subjects.map((subject) => (
          <option key={subject.id} value={subject.id}>
            {subject.name}
          </option>
        ))}
      </Select>

      <Select value={filters.priority} onChange={(event) => onChange({ ...filters, priority: event.target.value as TaskPriority | '' })}>
        <option value="">Todas as prioridades</option>
        <option value="low">Baixa</option>
        <option value="medium">Média</option>
        <option value="high">Alta</option>
      </Select>

      <Select value={filters.status} onChange={(event) => onChange({ ...filters, status: event.target.value as TaskStatus | '' })}>
        <option value="">Todos os status</option>
        <option value="pending">Pendente</option>
        <option value="in_progress">Em andamento</option>
        <option value="completed">Concluída</option>
      </Select>

      <Input
        type="date"
        value={filters.dueDate}
        onChange={(event) => onChange({ ...filters, dueDate: event.target.value })}
      />
    </div>
  );
}
