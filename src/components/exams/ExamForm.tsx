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
import type { Exam, Subject } from '@/types';

const examSchema = z.object({
  title: z.string().min(3, 'Informe o título da prova.'),
  subject_id: z.string().optional(),
  date: z.string().min(1, 'Informe a data.'),
  time: z.string().optional(),
  location: z.string().optional(),
  content: z.string().optional(),
  importance: z.coerce.number().min(1).max(5),
  status: z.enum(['scheduled', 'completed', 'missed']),
});

type ExamFormData = z.infer<typeof examSchema>;

interface ExamFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exam?: Exam | null;
  subjects: Subject[];
  loading?: boolean;
  onSubmit: (data: ExamFormData) => Promise<void>;
}

export function ExamForm({ open, onOpenChange, exam, subjects, loading = false, onSubmit }: ExamFormProps) {
  const defaultValues = useMemo<ExamFormData>(
    () => ({
      title: exam?.title ?? '',
      subject_id: exam?.subject_id ?? '',
      date: exam?.date ?? '',
      time: exam?.time ? exam.time.slice(0, 5) : '',
      location: exam?.location ?? '',
      content: exam?.content ?? '',
      importance: exam?.importance ?? 3,
      status: exam?.status ?? 'scheduled',
    }),
    [exam],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExamFormData>({
    resolver: zodResolver(examSchema),
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{exam ? 'Editar prova' : 'Nova prova'}</DialogTitle>
          <DialogDescription>Cadastre a prova e acompanhe as datas importantes.</DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={handleSubmit(async (values) => {
            await onSubmit({
              ...values,
              subject_id: values.subject_id || '',
              time: values.time || '',
              location: values.location || '',
              content: values.content || '',
            });
            onOpenChange(false);
          })}
        >
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input id="title" placeholder="Ex.: Prova de Biologia" {...register('title')} />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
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
              <Label htmlFor="importance">Importância</Label>
              <Input id="importance" type="number" min={1} max={5} {...register('importance')} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="date">Data</Label>
              <Input id="date" type="date" {...register('date')} />
              {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Hora</Label>
              <Input id="time" type="time" {...register('time')} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="location">Local</Label>
              <Input id="location" placeholder="Sala, campus, link..." {...register('location')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select id="status" {...register('status')}>
                <option value="scheduled">Agendada</option>
                <option value="completed">Realizada</option>
                <option value="missed">Perdida</option>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Conteúdo</Label>
            <Textarea id="content" placeholder="Tópicos cobrados na prova" {...register('content')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar prova'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
