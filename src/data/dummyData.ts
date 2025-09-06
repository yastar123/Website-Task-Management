import { Task, User } from '../types';

export const initializeDummyData = () => {
  // Initialize dummy tasks if not exists
  const existingTasks = localStorage.getItem('tasks');
  if (!existingTasks) {
    const dummyTasks: Task[] = [
      {
        id: '1',
        title: 'Develop User Authentication System',
        description: 'Implement secure login and registration system with password encryption',
        assignedTo: '4', // Alice Johnson (Staff)
        assignedBy: '3', // Jane Smith (Section Head)
        targetMonth: new Date().getMonth() + 1, // Current month
        targetYear: new Date().getFullYear(),
        status: 'new',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        department: 'IT',
        section: 'Development',
      },
      {
        id: '2',
        title: 'Database Migration',
        description: 'Migrate existing data to new database schema',
        assignedTo: '4', // Alice Johnson (Staff)
        assignedBy: '3', // Jane Smith (Section Head)
        targetMonth: new Date().getMonth() + 1, // Current month
        targetYear: new Date().getFullYear(),
        status: 'process',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        department: 'IT',
        section: 'Development',
      },
      {
        id: '3',
        title: 'API Documentation',
        description: 'Create comprehensive API documentation for external developers',
        assignedTo: '4', // Alice Johnson (Staff)
        assignedBy: '2', // John Doe (Department Head)
        targetMonth: (new Date().getMonth() + 2) % 12 || 12, // Next month
        targetYear: new Date().getFullYear(),
        status: 'new',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        department: 'IT',
        section: 'Development',
      },
      {
        id: '4',
        title: 'Security Audit',
        description: 'Conduct thorough security audit of the application',
        assignedTo: '4', // Alice Johnson (Staff)
        assignedBy: '2', // John Doe (Department Head)
        targetMonth: new Date().getMonth() + 1, // Current month
        targetYear: new Date().getFullYear(),
        status: 'completed',
        realization: 100,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        department: 'IT',
        section: 'Development',
      },
      {
        id: '5',
        title: 'Performance Optimization',
        description: 'Optimize application performance and reduce load times',
        assignedTo: '4', // Alice Johnson (Staff)
        assignedBy: '3', // Jane Smith (Section Head)
        targetMonth: (new Date().getMonth()) % 12 || 12, // Last month
        targetYear: new Date().getFullYear(),
        status: 'postponed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        department: 'IT',
        section: 'Development',
      },
    ];

    localStorage.setItem('tasks', JSON.stringify(dummyTasks));
  }
};