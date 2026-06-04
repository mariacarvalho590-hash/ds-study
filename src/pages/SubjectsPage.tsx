import { Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { SubjectCard } from '@/components/subjects/SubjectCard';
import { SubjectDetails } from '@/components/subjects/SubjectDetails';
import { SubjectForm } from '@/components/subjects/SubjectForm';
import { Button } from '@/components/ui/button';
import { useExams } from '@/hooks/useExams';
import { useSubjects } from '@/hooks/useSubjects';
import { useTasks } from '@/hooks/useTasks';
import { supabase } from '@/lib/supabaseClient';
import type { StudySession, Subject } from '@/types';

export default function SubjectsPage() {
  const { subjects, createSubject, updateSubject, deleteSubject } = useSubjects();
  const { tasks } = useTasks();
  const { exams } = useExams();
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSessions = async () => {
      const { data } = await supabase.from('study_sessions').select('*');
      setSessions((data ?? []) as StudySession[]);
    };

    void fetchSessions();
  }, []);

  const stats = useMemo(() => {
    return subjects.map((subject) => {
      const subjectTasks = tasks.filter((task) => task.subject_id === subject.id);
      const pendingTasks = subjectTasks.filter((task) => task.status !== 'completed').length;
      const completedTasks = subjectTasks.filter((task) => task.status === 'completed').length;
      const examsCount = exams.filter((exam) => exam.subject_id === subject.id).length;
      const studyHours = sessions
        .filter((session) => session.subject_id === subject.id)
        .reduce((sum, session) => sum + Number(session.hours_studied || 0), 0);
      const progress = subjectTasks.length ? Math.round((completedTasks / subjectTasks.length) * 100) : 0;

      return { subject, pendingTasks, examsCount, studyHours, progress };
    });
  }, [exams, sessions, subjects, tasks]);

  const saveSubject = async (payload: { name: string; color: string; description?: string }) => {
    try {
      setSaving(true);
      if (selectedSubject) {
        await updateSubject(selectedSubject.id, payload);
        toast.success('Matéria atualizada.');
      } else {
        await createSubject(payload);
        toast.success('Matéria criada.');
      }
    } catch (error) {
      toast.error('Não foi possível salvar a matéria.', { description: (error as Error).message });
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const openCreate = () => {
    setSelectedSubject(null);
    setModalOpen(true);
  };

  const openEdit = (subject: Subject) => {
    setSelectedSubject(subject);
    setModalOpen(true);
  };

  const openDetails = (subject: Subject) => {
    setSelectedSubject(subject);
    setDetailsOpen(true);
  };

  const removeSubject = async (subject: Subject) => {
    if (!window.confirm(`Deseja remover a matéria "${subject.name}"?`)) return;
    try {
      await deleteSubject(subject.id);
      toast.success('Matéria removida.');
    } catch (error) {
      toast.error('Não foi possível remover a matéria.', { description: (error as Error).message });
    }
  };

  const selectedTasks = tasks.filter((task) => task.subject_id === selectedSubject?.id);
  const selectedExams = exams.filter((exam) => exam.subject_id === selectedSubject?.id);
  const selectedStudyHours = sessions
    .filter((session) => session.subject_id === selectedSubject?.id)
    .reduce((sum, session) => sum + Number(session.hours_studied || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Matérias</h1>
          <p className="text-sm text-muted-foreground">Cadastre, edite e acompanhe o desempenho por matéria.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Nova matéria
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ subject, pendingTasks, examsCount, studyHours, progress }) => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            pendingTasks={pendingTasks}
            examsCount={examsCount}
            studyHours={studyHours}
            progress={progress}
            onView={() => openDetails(subject)}
            onEdit={() => openEdit(subject)}
            onDelete={() => void removeSubject(subject)}
          />
        ))}
      </div>

      <SubjectForm
        open={modalOpen}
        onOpenChange={setModalOpen}
        subject={selectedSubject}
        loading={saving}
        onSubmit={saveSubject}
      />

      <SubjectDetails
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        subject={selectedSubject}
        tasks={selectedTasks}
        exams={selectedExams}
        studyHours={selectedStudyHours}
      />
    </div>
  );
}
