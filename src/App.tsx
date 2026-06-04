import { Navigate, Route, Routes } from 'react-router-dom';

import { Layout } from '@/components/layout/Layout';
import { useAuth } from '@/hooks/useAuth';
import Dashboard from '@/pages/Dashboard';
import ExamsPage from '@/pages/ExamsPage';
import GoalsPage from '@/pages/GoalsPage';
import Login from '@/pages/Login';
import ReportsPage from '@/pages/ReportsPage';
import SettingsPage from '@/pages/SettingsPage';
import SubjectsPage from '@/pages/SubjectsPage';
import TasksPage from '@/pages/TasksPage';

function ProtectedLayout() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="rounded-2xl border bg-card px-6 py-4 text-sm text-muted-foreground shadow-sm">Carregando DS Study...</div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Layout />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/subjects" element={<SubjectsPage />} />
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/goals" element={<GoalsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
