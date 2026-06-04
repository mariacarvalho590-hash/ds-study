import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { Goal, Subject } from '@/types';

const goalSchema = z.object({
  type: z.enum(['study_hours', 'tasks_completed', 'subject_progress', 'exams_completed']),
  target_value: z.coerce.number().min(1, 'Informe uma meta válida.'),
  subject_id: z.string().optional(),
  deadline: z.string().optional(),
});

type GoalFormData = z.infer<typeof goalSchema>;

interface GoalFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal?: Goal | null;
  subjects: Subject[];
  loading?: boolean;
  onSubmit: (data: GoalFormData) => Promise<void>;
}

export function GoalForm({ open, onOpenChange, goal, subjects, loading = false, onSubmit }: GoalFormProps) {
  const defaultValues = useMemo<GoalFormData>(
    () => ({
      type: goal?.type ?? 'study_hours',
      target_value: Number(goal?.target_value ?? 10),
      subject_id: goal?.subject_id ?? '',
      deadline: goal?.deadline ?? '',
    }),
    [goal],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GoalFormData>({
    resolver: zodResolver(goalSchema),
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{goal ? 'Editar meta' : 'Nova meta'}</DialogTitle>
          <DialogDescription>Defina um objetivo mensurável para acompanhar seu avanço.</DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={handleSubmit(async (values) => {
            await onSubmit(values);
            onOpenChange(false);
          })}
        >
          <div className="space-y-2">
            <Label htmlFor="type">Tipo</Label>
            <Select id="type" {...register('type')}>
              <option value="study_hours">Tempo de estudo</option>
              <option value="tasks_completed">Tarefas concluídas</option>
              <option value="subject_progress">Progresso da matéria</option>
              <option value="exams_completed">Provas realizadas</option>
            </Select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="target_value">Meta alvo</Label>
              <Input id="target_value" type="number" min={1} step={1} {...register('target_value')} />
              {errors.target_value && <p className="text-sm text-destructive">{errors.target_value.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="deadline">Prazo</Label>
              <Input id="deadline" type="date" {...register('deadline')} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject_id">Matéria vinculada (opcional)</Label>
            <Select id="subject_id" {...register('subject_id')}>
              <option value="">Meta geral</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar meta'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
