import { useEffect, useRef } from 'react';
import { Chart } from 'chart.js/auto';
import type { Plugin } from 'chart.js';
import type { TaskStats } from '@/types/task';
import { useTheme } from '@/context/ThemeContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import styles from './ProgressChart.module.css';

const ACTIVE_COLOR = 'rgba(245, 158, 11, 0.8)';
const ACTIVE_BORDER = 'rgba(245, 158, 11, 1)';
const COMPLETED_COLOR = 'rgba(16, 185, 129, 0.8)';
const COMPLETED_BORDER = 'rgba(16, 185, 129, 1)';

/**
 * Doughnut center-text plugin: renders the completion percentage
 * inside the chart instead of adding a noisy label.
 */
type DoughnutChart = Chart<'doughnut', number[], string> & {
  centerTextColor?: string;
};

const centerTextPlugin: Plugin<'doughnut'> = {
  id: 'centerText',
  afterDraw(chart) {
    const { ctx } = chart;
    const data = chart.data.datasets[0].data as number[];
    const total = data.reduce((sum, value) => sum + value, 0);
    const completed = data[1] ?? 0;
    const text =
      total > 0 ? `${Math.round((completed / total) * 100)}%` : 'No tasks';

    const arc = chart.getDatasetMeta(0).data[0];
    const x = arc ? arc.x : chart.width / 2;
    const y = arc ? arc.y : chart.height / 2;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
    ctx.fillStyle = (chart as DoughnutChart).centerTextColor ?? '#0f172a';
    ctx.fillText(text, x, y);
    ctx.restore();
  },
};

function applyTheme(chart: DoughnutChart, theme: 'light' | 'dark') {
  const isDark = theme === 'dark';
  const text = isDark ? '#f1f5f9' : '#0f172a';
  const grid = isDark ? '#334155' : '#e2e8f0';
  const tooltipBackground = isDark ? '#1e293b' : '#ffffff';

  const plugins = chart.options.plugins!;
  plugins.legend!.labels!.color = text;
  plugins.title!.color = text;
  const tooltip = plugins.tooltip!;
  tooltip.backgroundColor = tooltipBackground;
  tooltip.titleColor = text;
  tooltip.bodyColor = text;
  tooltip.borderColor = grid;
  chart.centerTextColor = text;
  chart.update();
}

interface ProgressChartProps {
  stats: TaskStats;
}

export function ProgressChart({ stats }: ProgressChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<DoughnutChart | null>(null);
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isDark = theme === 'dark';
    const text = isDark ? '#f1f5f9' : '#0f172a';

    const chart: DoughnutChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Active', 'Completed'],
        datasets: [
          {
            data: [stats.active, stats.completed],
            backgroundColor: [ACTIVE_COLOR, COMPLETED_COLOR],
            borderColor: [ACTIVE_BORDER, COMPLETED_BORDER],
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reduceMotion
          ? false
          : { animateScale: true, animateRotate: true },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: text,
              font: {
                size: 14,
                family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto',
              },
              padding: 20,
            },
          },
          title: {
            display: true,
            text: 'Task Distribution',
            color: text,
            font: {
              size: 18,
              weight: 'bold',
            },
            padding: 20,
          },
          tooltip: {
            backgroundColor: isDark ? '#1e293b' : '#ffffff',
            titleColor: text,
            bodyColor: text,
            borderColor: isDark ? '#334155' : '#e2e8f0',
            borderWidth: 1,
            padding: 12,
            displayColors: true,
            callbacks: {
              label(context) {
                const label = context.label ?? '';
                const value = (context.parsed as number) ?? 0;
                const total = (context.dataset.data as number[]).reduce(
                  (sum, v) => sum + v,
                  0
                );
                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                return `${label}: ${value} (${percentage}%)`;
              },
            },
          },
        },
      },
      plugins: [centerTextPlugin],
    });

    chart.centerTextColor = text;
    chartRef.current = chart;

    return () => {
      chart.destroy();
      chartRef.current = null;
    };
    // Chart is created once; data and colors update in dedicated effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chartRef.current) {
      applyTheme(chartRef.current, theme);
    }
  }, [theme]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    chart.data.datasets[0].data = [stats.active, stats.completed];
    chart.update();
  }, [stats]);

  return (
    <div
      className={styles.wrapper}
      role="img"
      aria-label={`Task distribution: ${stats.active} active, ${stats.completed} completed.`}
    >
      <canvas ref={canvasRef} />
    </div>
  );
}
