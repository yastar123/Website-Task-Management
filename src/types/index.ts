export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'department_head' | 'section_head' | 'staff';
  department?: string;
  section?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedBy: string;
  targetMonth: number;
  targetYear: number;
  status: 'new' | 'process' | 'completed' | 'postponed' | 'deleted';
  realization?: number;
  createdAt: string;
  updatedAt: string;
  department: string;
  section?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface TaskStats {
  total: number;
  new: number;
  process: number;
  completed: number;
  postponed: number;
  deleted: number;
}