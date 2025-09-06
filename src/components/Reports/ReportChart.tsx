import React, { useEffect, useRef } from 'react';
import { TaskStats } from '../../types';

interface ReportChartProps {
  stats: TaskStats;
}

const ReportChart: React.FC<ReportChartProps> = ({ stats }) => {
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
      ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
      return;
    }

    // Draw bar chart
    const barWidth = 60;
    const barSpacing = 20;
    const startX = 50;
    const maxBarHeight = canvas.height - 100;
    const maxValue = Math.max(...data.map(d => d.value));

    data.forEach((item, index) => {
      const barHeight = maxValue > 0 ? (item.value / maxValue) * maxBarHeight : 0;
      const x = startX + index * (barWidth + barSpacing);
      const y = canvas.height - 50 - barHeight;

      // Draw bar
      ctx.fillStyle = item.color;
      ctx.fillRect(x, y, barWidth, barHeight);

      // Draw value on top of bar
      ctx.fillStyle = '#374151';
      ctx.font = '14px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(item.value.toString(), x + barWidth / 2, y - 10);

      // Draw label
      ctx.fillText(item.label, x + barWidth / 2, canvas.height - 20);
    });
  };

  return (
    <div className="w-full h-64 flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={400}
        height={250}
        className="max-w-full h-auto"
      />
    </div>
  );
};

export default ReportChart;