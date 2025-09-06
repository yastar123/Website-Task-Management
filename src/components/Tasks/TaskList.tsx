import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Edit, Trash2, CheckCircle, Clock, Pause } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Task } from '../../types';
import { getTasksByUser, isTaskUrgent, getMonthName } from '../../utils/taskUtils';
import TaskModal from './TaskModal';

const TaskList: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadTasks();
  }, [user]);

  useEffect(() => {
    filterTasks();
  }, [tasks, searchTerm, statusFilter]);

  const loadTasks = () => {
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const userTasks = user ? getTasksByUser(allTasks, user) : [];
    setTasks(userTasks);
  };

  const filterTasks = () => {
    let filtered = tasks;

    if (searchTerm) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter);
    }

    setFilteredTasks(filtered);
  };

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
      const updatedTasks = allTasks.map((task: Task) =>
        task.id === taskId ? { ...task, status: 'deleted' as const, updatedAt: new Date().toISOString() } : task
      );
      localStorage.setItem('tasks', JSON.stringify(updatedTasks));
      loadTasks();
    }
  };

  const handleStatusChange = (taskId: string, newStatus: Task['status']) => {
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const updatedTasks = allTasks.map((task: Task) =>
      task.id === taskId ? { ...task, status: newStatus, updatedAt: new Date().toISOString() } : task
    );
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    loadTasks();
  };

  const canCreateTask = user?.role !== 'staff';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-700';
      case 'process':
        return 'bg-yellow-100 text-yellow-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'postponed':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-600">Manage your tasks and assignments</p>
        </div>
        {canCreateTask && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>New Task</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="process">In Process</option>
              <option value="completed">Completed</option>
              <option value="postponed">Postponed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTasks.map((task) => {
          const urgent = isTaskUrgent(task);
          return (
            <div
              key={task.id}
              className={`bg-white rounded-lg shadow-sm border p-6 transition-all ${
                urgent ? 'border-red-300 shadow-red-100 animate-pulse' : 'border-gray-200'
              }`}
              style={{
                animation: urgent ? 'blink 2s infinite' : 'none'
              }}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-semibold text-gray-900 text-lg">{task.title}</h3>
                <div className="flex space-x-2">
                  {canCreateTask && (
                    <button
                      onClick={() => {
                        setEditingTask(task);
                        setIsModalOpen(true);
                      }}
                      className="text-gray-400 hover:text-blue-600 transition-colors"
                    >
                      <Edit size={18} />
                    </button>
                  )}
                  {canCreateTask && (
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-gray-600 text-sm mb-4 line-clamp-3">{task.description}</p>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(task.status)}`}>
                    {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                  </span>
                  {urgent && (
                    <span className="text-red-600 text-xs font-medium">URGENT!</span>
                  )}
                </div>

                <div className="text-sm text-gray-500">
                  <p>Target: {getMonthName(task.targetMonth)} {task.targetYear}</p>
                  {task.realization && (
                    <p>Realization: {task.realization}%</p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2 pt-3">
                  {task.status === 'new' && (
                    <button
                      onClick={() => handleStatusChange(task.id, 'process')}
                      className="flex-1 bg-blue-100 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-200 transition-colors flex items-center justify-center space-x-1"
                    >
                      <Clock size={16} />
                      <span>Start</span>
                    </button>
                  )}
                  {task.status === 'process' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(task.id, 'completed')}
                        className="flex-1 bg-green-100 text-green-700 px-3 py-2 rounded-lg hover:bg-green-200 transition-colors flex items-center justify-center space-x-1"
                      >
                        <CheckCircle size={16} />
                        <span>Complete</span>
                      </button>
                      <button
                        onClick={() => handleStatusChange(task.id, 'postponed')}
                        className="flex-1 bg-red-100 text-red-700 px-3 py-2 rounded-lg hover:bg-red-200 transition-colors flex items-center justify-center space-x-1"
                      >
                        <Pause size={16} />
                        <span>Postpone</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <CheckCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-500">No tasks found</p>
        </div>
      )}

      {/* Task Modal */}
      {isModalOpen && (
        <TaskModal
          task={editingTask}
          onClose={() => {
            setIsModalOpen(false);
            setEditingTask(null);
          }}
          onSave={() => {
            loadTasks();
            setIsModalOpen(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
};

export default TaskList;