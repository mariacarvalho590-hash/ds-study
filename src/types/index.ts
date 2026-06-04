export type ThemeMode = 'light' | 'dark' | 'system';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type ExamStatus = 'scheduled' | 'completed' | 'missed';
export type GoalType = 'study_hours' | 'tasks_completed' | 'subject_progress' | 'exams_completed';
export type FilterPeriod = 'weekly' | 'monthly' | 'semesterly';

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  theme: ThemeMode;
  notifications_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  color: string;
  description: string | null;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  estimated_time: number;
  is_pinned: boolean;
  created_at: string;
  subject?: Subject | null;
}

export interface Exam {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  date: string;
  time: string | null;
  location: string | null;
  content: string | null;
  importance: number;
  status: ExamStatus;
  created_at: string;
  subject?: Subject | null;
}

export interface Goal {
  id: string;
  user_id: string;
  type: GoalType;
  target_value: number;
  current_value: number;
  subject_id: string | null;
  deadline: string | null;
  created_at: string;
  subject?: Subject | null;
}

export interface StudySession {
  id: string;
  user_id: string;
  subject_id: string | null;
  hours_studied: number;
  date: string;
  subject?: Subject | null;
}

export interface DashboardStats {
  pendingTasks: number;
  completedTasks: number;
  totalStudyHours: number;
  upcomingExams: number;
}
