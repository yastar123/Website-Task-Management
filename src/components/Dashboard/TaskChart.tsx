import React, { useEffect, useRef } from 'react';
import { TaskStats } from '../../types';

interface TaskChartProps {
  stats: TaskStats;
}

const TaskChart: React.FC<TaskChartProps> = ({ stats }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    drawChart();
  }, [stats]);

  const drawChart = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 80;

    const data = [
      { label: 'New', value: stats.new, color: '#3B82F6' },
      { label: 'Process', value: stats.process, color: '#F59E0B' },
      { label: 'Completed', value: stats.completed, color: '#10B981' },
      { label: 'Postponed', value: stats.postponed, color: '#EF4444' },
    ];

    const total = data.reduce((sum, item) => sum + item.value, 0);

    if (total === 0) {
      ctx.font = '16px Inter';
      ctx.fillStyle = '#6B7280';
      ctx.textAlign = 'center';
      ctx.fillText('No tasks available', centerX, centerY);
      return;
    }

    let currentAngle = -Math.PI / 2; // Start from top

    data.forEach((item) => {
      const sliceAngle = (item.value / total) * 2 * Math.PI;
      
      // Draw pie slice
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();

      currentAngle += sliceAngle;
    });

    // Draw legend
    const legendX = 20;
    let legendY = 20;

    data.forEach((item) => {
      if (item.value > 0) {
        // Color box
        ctx.fillStyle = item.color;
        ctx.fillRect(legendX, legendY, 12, 12);

        // Label
        ctx.fillStyle = '#374151';
        ctx.font = '14px Inter';
        ctx.textAlign = 'left';
        ctx.fillText(`${item.label}: ${item.value}`, legendX + 20, legendY + 10);

        legendY += 25;
      }
    });
  };

  return (
    <div className="w-full h-64 flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={300}
        height={200}
        className="max-w-full h-auto"
      />
    </div>
  );
};

export default TaskChart;