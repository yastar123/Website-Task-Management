import React, { useEffect } from 'react';
import { AlertTriangle, Clock, Play } from 'lucide-react';
import { Task } from '../../types';
import { playNotificationSound, getMonthName } from '../../utils/taskUtils';

interface UrgentTasksListProps {
  tasks: Task[];
  onTaskUpdate: () => void;
}

const UrgentTasksList: React.FC<UrgentTasksListProps> = ({ tasks, onTaskUpdate }) => {
  useEffect(() => {
    if (tasks.length > 0) {
      // Play notification sound for urgent tasks
      playNotificationSound();
    }
  }, [tasks.length]);

  const handleUpdateStatus = (taskId: string, newStatus: Task['status']) => {
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const updatedTasks = allTasks.map((task: Task) =>
      task.id === taskId ? { ...task, status: newStatus, updatedAt: new Date().toISOString() } : task
    );
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    onTaskUpdate();
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <Clock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-gray-500">No urgent tasks this month</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-64 overflow-y-auto">
      {tasks.map((task) => (
        <div
          key={task.id}
          className={`p-4 border border-red-200 rounded-lg bg-red-50 animate-pulse ${
            task.status === 'new' ? 'border-red-300 bg-red-100' : ''
          }`}
          style={{
            animation: task.status === 'new' ? 'blink 1s infinite' : 'none'
          }}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle size={16} className="text-red-600" />
                <h3 className="font-medium text-gray-900 text-sm">{task.title}</h3>
              </div>
              <p className="text-xs text-gray-600 mb-2">{task.description}</p>
              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <span>Target: {getMonthName(task.targetMonth)} {task.targetYear}</span>
                <span className={`px-2 py-1 rounded ${
                  task.status === 'new' ? 'bg-blue-100 text-blue-700' :
                  task.status === 'process' ? 'bg-yellow-100 text-yellow-700' : ''
                }`}>
                  {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                </span>
              </div>
            </div>
            {task.status === 'new' && (
              <button
                onClick={() => handleUpdateStatus(task.id, 'process')}
                className="ml-3 p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                title="Start Task"
              >
                <Play size={16} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default UrgentTasksList;