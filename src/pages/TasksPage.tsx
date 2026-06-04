import { KanbanSquare, List, Plus, Rows3, CalendarRange } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { TaskCalendar } from '@/components/tasks/TaskCalendar';
import { TaskFilters, type TaskFilterState } from '@/components/tasks/TaskFilters';
import { TaskKanban } from '@/components/tasks/TaskKanban';
import { TaskList } from '@/components/tasks/TaskList';
import { TaskModal } from '@/components/tasks/TaskModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useSubjects } from '@/hooks/useSubjects';
import { useTasks } from '@/hooks/useTasks';
import type { Task, TaskStatus } from '@/types';

const defaultFilters: TaskFilterState = {
  search: '',
  subjectId: '',
  priority: '',
  status: '',
  dueDate: '',
};

export default function TasksPage() {
  const { tasks, createTask, updateTask, deleteTask, togglePinned, markCompleted } = useTasks();
  const { subjects } = useSubjects();
  const [view, setView] = useState<'list' | 'kanban' | 'calendar'>('list');
  const [filters, setFilters] = useState<TaskFilterState>(defaultFilters);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const matchSearch = task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
          task.description?.toLowerCase().includes(filters.search.toLowerCase());
        const matchSubject = !filters.subjectId || task.subject_id === filters.subjectId;
        const matchPriority = !filters.priority || task.priority === filters.priority;
        const matchStatus = !filters.status || task.status === filters.status;
        const matchDate = !filters.dueDate || task.due_date?.slice(0, 10) === filters.dueDate;

        return Boolean(matchSearch && matchSubject && matchPriority && matchStatus && matchDate);
      }),
    [filters, tasks],
  );

  const openCreateModal = () => {
    setSelectedTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setSelectedTask(task);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload: Parameters<typeof createTask>[0]) => {
    try {
      setSaving(true);
      if (selectedTask) {
        await updateTask(selectedTask.id, payload);
        toast.success('Tarefa atualizada com sucesso.');
      } else {
        await createTask(payload);
        toast.success('Tarefa criada com sucesso.');
      }
    } catch (error) {
      toast.error('Não foi possível salvar a tarefa.', { description: (error as Error).message });
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async (task: Task) => {
    if (!window.confirm(`Deseja remover a tarefa "${task.title}"?`)) return;
    try {
      await deleteTask(task.id);
      toast.success('Tarefa removida.');
    } catch (error) {
      toast.error('Não foi possível remover a tarefa.', { description: (error as Error).message });
    }
  };

  const handleStatusChange = async (task: Task, status: TaskStatus) => {
    try {
      await updateTask(task.id, { status });
      toast.success('Status atualizado.');
    } catch (error) {
      toast.error('Falha ao atualizar status.', { description: (error as Error).message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tarefas</h1>
          <p className="text-sm text-muted-foreground">Gerencie atividades em lista, kanban e calendário.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-2xl border bg-card p-1">
            <Button variant={view === 'list' ? 'default' : 'ghost'} size="sm" onClick={() => setView('list')}>
              <List className="h-4 w-4" />
            </Button>
            <Button variant={view === 'kanban' ? 'default' : 'ghost'} size="sm" onClick={() => setView('kanban')}>
              <KanbanSquare className="h-4 w-4" />
            </Button>
            <Button variant={view === 'calendar' ? 'default' : 'ghost'} size="sm" onClick={() => setView('calendar')}>
              <CalendarRange className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Nova tarefa
          </Button>
        </div>
      </div>

      <TaskFilters subjects={subjects} filters={filters} onChange={setFilters} />

      <Card>
        <CardContent className="flex items-center justify-between p-4 text-sm text-muted-foreground">
          <span>{filteredTasks.length} tarefa(s) encontradas</span>
          <span className="inline-flex items-center gap-2">
            <Rows3 className="h-4 w-4" />
            Visualização {view === 'list' ? 'em lista' : view === 'kanban' ? 'kanban' : 'calendário'}
          </span>
        </CardContent>
      </Card>

      {view === 'list' && (
        <TaskList
          tasks={filteredTasks}
          onEdit={openEditModal}
          onDelete={handleDeleteTask}
          onTogglePin={(task) => void togglePinned(task)}
          onComplete={(task) => void markCompleted(task)}
        />
      )}

      {view === 'kanban' && (
        <TaskKanban
          tasks={filteredTasks}
          onEdit={openEditModal}
          onDelete={handleDeleteTask}
          onTogglePin={(task) => void togglePinned(task)}
          onStatusChange={(task, status) => void handleStatusChange(task, status)}
        />
      )}

      {view === 'calendar' && <TaskCalendar tasks={filteredTasks} onEdit={openEditModal} />}

      <TaskModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        task={selectedTask}
        subjects={subjects}
        loading={saving}
        onSubmit={handleSaveTask}
      />
    </div>
  );
}
