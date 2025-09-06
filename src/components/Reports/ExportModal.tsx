import React, { useState } from 'react';
import { X, Download, FileText, Calendar } from 'lucide-react';
import { Task, TaskStats } from '../../types';

interface ExportModalProps {
  tasks: Task[];
  stats: TaskStats;
  period: string;
  onClose: () => void;
}

const ExportModal: React.FC<ExportModalProps> = ({ tasks, stats, period, onClose }) => {
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');
  const [includeDetails, setIncludeDetails] = useState(true);

  const exportToCSV = () => {
    const headers = ['Title', 'Description', 'Status', 'Assigned To', 'Target Month', 'Target Year', 'Realization', 'Created At'];
    const csvContent = [
      headers.join(','),
      ...tasks.map(task => [
        `"${task.title}"`,
        `"${task.description}"`,
        task.status,
        task.assignedTo,
        task.targetMonth,
        task.targetYear,
        task.realization || 0,
        task.createdAt
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `task-report-${period.replace(' ', '-')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToJSON = () => {
    const exportData = {
      period,
      generatedAt: new Date().toISOString(),
      summary: stats,
      tasks: includeDetails ? tasks : undefined,
      taskCount: tasks.length
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `task-report-${period.replace(' ', '-')}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleExport = () => {
    if (exportFormat === 'csv') {
      exportToCSV();
    } else {
      exportToJSON();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Export Report</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Calendar size={20} className="text-blue-600" />
              <span className="font-medium text-gray-900">Period: {period}</span>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Total Tasks:</span>
                  <span className="font-medium ml-2">{stats.total}</span>
                </div>
                <div>
                  <span className="text-gray-600">Completed:</span>
                  <span className="font-medium ml-2">{stats.completed}</span>
                </div>
                <div>
                  <span className="text-gray-600">In Process:</span>
                  <span className="font-medium ml-2">{stats.process}</span>
                </div>
                <div>
                  <span className="text-gray-600">Postponed:</span>
                  <span className="font-medium ml-2">{stats.postponed}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Export Format
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="csv"
                  checked={exportFormat === 'csv'}
                  onChange={(e) => setExportFormat(e.target.value as 'csv')}
                  className="mr-3"
                />
                <FileText size={20} className="mr-2 text-green-600" />
                <span>CSV (Excel Compatible)</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="json"
                  checked={exportFormat === 'json'}
                  onChange={(e) => setExportFormat(e.target.value as 'json')}
                  className="mr-3"
                />
                <FileText size={20} className="mr-2 text-blue-600" />
                <span>JSON (Data Format)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={includeDetails}
                onChange={(e) => setIncludeDetails(e.target.checked)}
                className="mr-3"
              />
              <span className="text-sm text-gray-700">Include detailed task information</span>
            </label>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Download size={20} />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;