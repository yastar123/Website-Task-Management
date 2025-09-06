import React, { useState, useEffect } from 'react';
import { CheckSquare, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Task, TaskStats } from '../../types';
import { getTasksByUser, getTaskStats, isTaskUrgent } from '../../utils/taskUtils';
import TaskChart from './TaskChart';
import UrgentTasksList from './UrgentTasksList';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>({
    total: 0,
    new: 0,
    process: 0,
    completed: 0,
    postponed: 0,
    deleted: 0,
  });

  useEffect(() => {
    loadTasks();
  }, [user]);

  const loadTasks = () => {
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const userTasks = user ? getTasksByUser(allTasks, user) : [];
    setTasks(userTasks);
    setStats(getTaskStats(userTasks));
  };

  const urgentTasks = tasks.filter(isTaskUrgent);

  const statCards = [
    {
      title: 'Total Tasks',
      value: stats.total,
      icon: CheckSquare,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'In Process',
      value: stats.process,
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Urgent Tasks',
      value: urgentTasks.length,
      icon: AlertTriangle,
      color: 'bg-red-500',
      textColor: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Completed',
      value: stats.completed,
      icon: CheckCircle,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user?.name}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon size={24} className={stat.textColor} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Task Overview</h2>
          <TaskChart stats={stats} />
        </div>

        {/* Urgent Tasks */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Urgent Tasks This Month</h2>
          <UrgentTasksList tasks={urgentTasks} onTaskUpdate={loadTasks} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;