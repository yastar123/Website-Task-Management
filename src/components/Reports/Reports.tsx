import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Calendar, Filter, TrendingUp, Users, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Task, User, TaskStats } from '../../types';
import { getTasksByUser, getTaskStats, getMonthName } from '../../utils/taskUtils';
import ReportChart from './ReportChart';
import ExportModal from './ExportModal';

const Reports: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<TaskStats>({
    total: 0,
    new: 0,
    process: 0,
    completed: 0,
    postponed: 0,
    deleted: 0,
  });
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedUser, setSelectedUser] = useState('all');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, [user, selectedMonth, selectedYear, selectedUser]);

  const loadData = () => {
    const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    
    let filteredTasks = user ? getTasksByUser(allTasks, user) : [];
    
    // Filter by month and year
    filteredTasks = filteredTasks.filter(task => 
      task.targetMonth === selectedMonth && task.targetYear === selectedYear
    );

    // Filter by user if selected
    if (selectedUser !== 'all') {
      filteredTasks = filteredTasks.filter(task => task.assignedTo === selectedUser);
    }

    setTasks(filteredTasks);
    setStats(getTaskStats(filteredTasks));

    // Load users based on role
    let availableUsers = allUsers;
    if (user?.role === 'department_head') {
      availableUsers = allUsers.filter((u: User) => 
        u.department === user.department && u.role !== 'admin'
      );
    } else if (user?.role === 'section_head') {
      availableUsers = allUsers.filter((u: User) => 
        u.department === user.department && 
        u.section === user.section && 
        u.role === 'staff'
      );
    }
    setUsers(availableUsers);
  };

  const getCompletionRate = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats.completed / stats.total) * 100);
  };

  const getProductivityMetrics = () => {
    const totalAssigned = stats.total;
    const inProgress = stats.process;
    const completed = stats.completed;
    const overdue = stats.postponed;
    
    return {
      efficiency: totalAssigned > 0 ? Math.round((completed / totalAssigned) * 100) : 0,
      workload: inProgress + stats.new,
      performance: totalAssigned > 0 ? Math.round(((completed + inProgress) / totalAssigned) * 100) : 0,
    };
  };

  const metrics = getProductivityMetrics();

  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: getMonthName(i + 1)
  }));

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600">Task performance and productivity insights</p>
        </div>
        <button
          onClick={() => setIsExportModalOpen(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
        >
          <Download size={20} />
          <span>Export Report</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <Calendar size={20} className="text-gray-400" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {months.map(month => (
                <option key={month.value} value={month.value}>{month.label}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {(user?.role === 'admin' || user?.role === 'department_head' || user?.role === 'section_head') && (
            <div className="flex items-center space-x-2">
              <Filter size={20} className="text-gray-400" />
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Users</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completion Rate</p>
              <p className="text-2xl font-bold text-green-600">{getCompletionRate()}%</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle size={24} className="text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Tasks</p>
              <p className="text-2xl font-bold text-blue-600">{metrics.workload}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Clock size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Performance</p>
              <p className="text-2xl font-bold text-purple-600">{metrics.performance}%</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUp size={24} className="text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tasks</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-lg">
              <BarChart3 size={24} className="text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Distribution Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Task Distribution</h2>
          <ReportChart stats={stats} />
        </div>

        {/* Task Details */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Task Breakdown</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="font-medium text-blue-900">New Tasks</span>
              <span className="text-blue-600 font-bold">{stats.new}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="font-medium text-yellow-900">In Process</span>
              <span className="text-yellow-600 font-bold">{stats.process}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="font-medium text-green-900">Completed</span>
              <span className="text-green-600 font-bold">{stats.completed}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
              <span className="font-medium text-red-900">Postponed</span>
              <span className="text-red-600 font-bold">{stats.postponed}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Tasks for {getMonthName(selectedMonth)} {selectedYear}
        </h2>
        {tasks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Task</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Assigned To</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Realization</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => {
                  const assignedUser = users.find(u => u.id === task.assignedTo);
                  return (
                    <tr key={task.id} className="border-b border-gray-100">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-gray-900">{task.title}</p>
                          <p className="text-gray-500 text-xs">{task.description}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {assignedUser?.name || 'Unknown'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          task.status === 'new' ? 'bg-blue-100 text-blue-700' :
                          task.status === 'process' ? 'bg-yellow-100 text-yellow-700' :
                          task.status === 'completed' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {task.realization ? `${task.realization}%` : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <BarChart3 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-500">No tasks found for the selected period</p>
          </div>
        )}
      </div>

      {/* Export Modal */}
      {isExportModalOpen && (
        <ExportModal
          tasks={tasks}
          stats={stats}
          period={`${getMonthName(selectedMonth)} ${selectedYear}`}
          onClose={() => setIsExportModalOpen(false)}
        />
      )}
    </div>
  );
};

export default Reports;