import { Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { ExamDetails } from '@/components/exams/ExamDetails';
import { ExamForm } from '@/components/exams/ExamForm';
import { ExamList } from '@/components/exams/ExamList';
import { Button } from '@/components/ui/button';
import { useExams } from '@/hooks/useExams';
import { useSubjects } from '@/hooks/useSubjects';
import type { Exam } from '@/types';

export default function ExamsPage() {
  const { exams, createExam, updateExam, deleteExam, markAsCompleted } = useExams();
  const { subjects } = useSubjects();
  const [modalOpen, setModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [saving, setSaving] = useState(false);

  const saveExam = async (payload: {
    title: string;
    subject_id?: string;
    date: string;
    time?: string;
    location?: string;
    content?: string;
    importance: number;
    status: Exam['status'];
  }) => {
    const normalizedPayload = {
      ...payload,
      subject_id: payload.subject_id || null,
      time: payload.time || null,
      location: payload.location || null,
      content: payload.content || null,
    };

    try {
      setSaving(true);
      if (selectedExam) {
        await updateExam(selectedExam.id, normalizedPayload);
        toast.success('Prova atualizada.');
      } else {
        await createExam(normalizedPayload);
        toast.success('Prova criada.');
      }
    } catch (error) {
      toast.error('Não foi possível salvar a prova.', { description: (error as Error).message });
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const removeExam = async (exam: Exam) => {
    if (!window.confirm(`Deseja remover a prova "${exam.title}"?`)) return;
    try {
      await deleteExam(exam.id);
      toast.success('Prova removida.');
    } catch (error) {
      toast.error('Não foi possível remover a prova.', { description: (error as Error).message });
    }
  };

  const completeExam = async (exam: Exam) => {
    try {
      await markAsCompleted(exam);
      toast.success('Prova marcada como realizada.');
    } catch (error) {
      toast.error('Falha ao atualizar a prova.', { description: (error as Error).message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Provas</h1>
          <p className="text-sm text-muted-foreground">Cadastre avaliações, revise conteúdo e marque provas realizadas.</p>
        </div>
        <Button
          onClick={() => {
            setSelectedExam(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Nova prova
        </Button>
      </div>

      <ExamList
        exams={exams}
        onView={(exam) => {
          setSelectedExam(exam);
          setDetailsOpen(true);
        }}
        onEdit={(exam) => {
          setSelectedExam(exam);
          setModalOpen(true);
        }}
        onDelete={(exam) => void removeExam(exam)}
        onComplete={(exam) => void completeExam(exam)}
      />

      <ExamForm
        open={modalOpen}
        onOpenChange={setModalOpen}
        exam={selectedExam}
        subjects={subjects}
        loading={saving}
        onSubmit={saveExam}
      />

      <ExamDetails open={detailsOpen} onOpenChange={setDetailsOpen} exam={selectedExam} onComplete={completeExam} />
    </div>
  );
}
