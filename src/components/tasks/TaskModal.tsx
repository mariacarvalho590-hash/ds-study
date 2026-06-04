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
import { Textarea } from '@/components/ui/textarea';
import type { Subject, Task } from '@/types';

const taskSchema = z.object({
  title: z.string().min(3, 'Informe um título com pelo menos 3 caracteres.'),
  description: z.string().optional(),
  subject_id: z.string().optional(),
  due_date: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['pending', 'in_progress', 'completed']),
  estimated_time: z.coerce.number().min(15, 'Informe ao menos 15 minutos.'),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface TaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  subjects: Subject[];
  loading?: boolean;
  onSubmit: (data: {
    title: string;
    description?: string | null;
    subject_id?: string | null;
    due_date?: string | null;
    priority: Task['priority'];
    status: Task['status'];
    estimated_time: number;
    is_pinned?: boolean;
  }) => Promise<void>;
}

export function TaskModal({ open, onOpenChange, task, subjects, loading = false, onSubmit }: TaskModalProps) {
  const defaultValues = useMemo<TaskFormData>(
    () => ({
      title: task?.title ?? '',
      description: task?.description ?? '',
      subject_id: task?.subject_id ?? '',
      due_date: task?.due_date ? task.due_date.slice(0, 16) : '',
      priority: task?.priority ?? 'medium',
      status: task?.status ?? 'pending',
      estimated_time: task?.estimated_time ?? 60,
    }),
    [task],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const submitForm = handleSubmit(async (values) => {
    await onSubmit({
      ...values,
      description: values.description || null,
      subject_id: values.subject_id || null,
      due_date: values.due_date ? new Date(values.due_date).toISOString() : null,
    });
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{task ? 'Editar tarefa' : 'Nova tarefa'}</DialogTitle>
          <DialogDescription>Preencha os campos abaixo para salvar a tarefa.</DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={submitForm}>
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input id="title" placeholder="Ex.: Revisar capítulo 03" {...register('title')} />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea id="description" placeholder="Detalhes da atividade" {...register('description')} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="subject_id">Matéria</Label>
              <Select id="subject_id" {...register('subject_id')}>
                <option value="">Sem matéria</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="due_date">Prazo</Label>
              <Input id="due_date" type="datetime-local" {...register('due_date')} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="priority">Prioridade</Label>
              <Select id="priority" {...register('priority')}>
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select id="status" {...register('status')}>
                <option value="pending">Pendente</option>
                <option value="in_progress">Em andamento</option>
                <option value="completed">Concluída</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimated_time">Tempo estimado (min)</Label>
              <Input id="estimated_time" type="number" min={15} step={15} {...register('estimated_time')} />
              {errors.estimated_time && <p className="text-sm text-destructive">{errors.estimated_time.message}</p>}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar tarefa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
