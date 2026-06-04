import { Plus, RefreshCcw } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { GoalCard } from '@/components/goals/GoalCard';
import { GoalForm } from '@/components/goals/GoalForm';
import { Button } from '@/components/ui/button';
import { useGoals } from '@/hooks/useGoals';
import { useSubjects } from '@/hooks/useSubjects';
import type { Goal } from '@/types';

export default function GoalsPage() {
  const { goals, createGoal, updateGoal, deleteGoal, syncProgress } = useGoals();
  const { subjects } = useSubjects();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [saving, setSaving] = useState(false);

  const saveGoal = async (payload: { type: Goal['type']; target_value: number; subject_id?: string; deadline?: string }) => {
    try {
      setSaving(true);
      if (selectedGoal) {
        await updateGoal(selectedGoal.id, { ...payload, subject_id: payload.subject_id || null, deadline: payload.deadline || null });
        toast.success('Meta atualizada.');
      } else {
        await createGoal({ ...payload, subject_id: payload.subject_id || null, deadline: payload.deadline || null });
        toast.success('Meta criada.');
      }
    } catch (error) {
      toast.error('Não foi possível salvar a meta.', { description: (error as Error).message });
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const removeGoal = async (goal: Goal) => {
    if (!window.confirm('Deseja remover esta meta?')) return;
    try {
      await deleteGoal(goal.id);
      toast.success('Meta removida.');
    } catch (error) {
      toast.error('Falha ao remover a meta.', { description: (error as Error).message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Metas</h1>
          <p className="text-sm text-muted-foreground">Defina objetivos e acompanhe a evolução automaticamente.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void syncProgress()}>
            <RefreshCcw className="h-4 w-4" />
            Atualizar progresso
          </Button>
          <Button
            onClick={() => {
              setSelectedGoal(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Nova meta
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            onEdit={() => {
              setSelectedGoal(goal);
              setModalOpen(true);
            }}
            onDelete={() => void removeGoal(goal)}
          />
        ))}
      </div>

      <GoalForm
        open={modalOpen}
        onOpenChange={setModalOpen}
        goal={selectedGoal}
        subjects={subjects}
        loading={saving}
        onSubmit={saveGoal}
      />
    </div>
  );
}
