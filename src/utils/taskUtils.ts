import { Task, User, TaskStats } from '../types';

export const getTasksByUser = (tasks: Task[], user: User): Task[] => {
  switch (user.role) {
    case 'admin':
      return tasks.filter(task => task.status !== 'deleted');
    case 'department_head':
      return tasks.filter(task => 
        task.department === user.department && task.status !== 'deleted'
      );
    case 'section_head':
      return tasks.filter(task => 
        task.department === user.department && 
        task.section === user.section && 
        task.status !== 'deleted'
      );
    case 'staff':
      return tasks.filter(task => 
        task.assignedTo === user.id && task.status !== 'deleted'
      );
    default:
      return [];
  }
};

export const getTaskStats = (tasks: Task[]): TaskStats => {
  return tasks.reduce((stats, task) => {
    stats.total++;
    stats[task.status as keyof TaskStats]++;
    return stats;
  }, {
    total: 0,
    new: 0,
    process: 0,
    completed: 0,
    postponed: 0,
    deleted: 0,
  });
};

export const isTaskUrgent = (task: Task): boolean => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();
  
  return task.targetMonth === currentMonth && 
         task.targetYear === currentYear && 
         (task.status === 'new' || task.status === 'process');
};

export const playNotificationSound = () => {
  // Create audio context for notification sound
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
  oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
  oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
};

export const getMonthName = (month: number): string => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[month - 1] || '';
};