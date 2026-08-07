/**
 * Chart Manager - Handles Chart.js visualization
 * Creates the chart once and updates data in place for performance.
 */

const ChartManager = {
  chartInstance: null,

  /**
   * Whether the Chart.js library is available
   */
  isAvailable() {
    return typeof window.Chart !== 'undefined';
  },

  /**
   * Resolve theme-dependent colors
   */
  themeColors() {
    const isDark =
      document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      isDark,
      text: isDark ? '#f1f5f9' : '#0f172a',
      grid: isDark ? '#334155' : '#e2e8f0',
      tooltipBg: isDark ? '#1e293b' : '#ffffff',
    };
  },

  /**
   * Doughnut center text plugin
   * Renders the completion percentage in the middle of the chart.
   */
  centerTextPlugin: {
    id: 'centerText',
    afterDraw(chart) {
      const { ctx } = chart;
      const data = chart.data.datasets[0].data;
      const total = data.reduce((a, b) => a + b, 0);
      const completed = data[1] || 0;
      const text = total > 0 ? `${Math.round((completed / total) * 100)}%` : 'No tasks';

      const meta = chart.getDatasetMeta(0);
      const arc = meta.data[0];
      const x = arc ? arc.x : chart.width / 2;
      const y = arc ? arc.y : chart.height / 2;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font =
        '700 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto';
      ctx.fillStyle = chart.centerTextColor || '#0f172a';
      ctx.fillText(text, x, y);
      ctx.restore();
    },
  },

  /**
   * Get (and lazily create) the chart instance
   */
  getChart() {
    if (this.chartInstance) return this.chartInstance;

    const canvas = document.getElementById('taskChart');
    if (!canvas || !this.isAvailable()) return null;

    const colors = this.themeColors();
    const reduceMotion = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

    const chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Active', 'Completed'],
        datasets: [
          {
            data: [0, 0],
            backgroundColor: [
              'rgba(245, 158, 11, 0.8)',
              'rgba(16, 185, 129, 0.8)',
            ],
            borderColor: ['rgba(245, 158, 11, 1)', 'rgba(16, 185, 129, 1)'],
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
              color: colors.text,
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
            color: colors.text,
            font: {
              size: 18,
              weight: 'bold',
            },
            padding: 20,
          },
          tooltip: {
            backgroundColor: colors.tooltipBg,
            titleColor: colors.text,
            bodyColor: colors.text,
            borderColor: colors.grid,
            borderWidth: 1,
            padding: 12,
            displayColors: true,
            callbacks: {
              label(context) {
                const label = context.label || '';
                const value = context.parsed || 0;
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage =
                  total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                return `${label}: ${value} (${percentage}%)`;
              },
            },
          },
        },
      },
      plugins: [this.centerTextPlugin],
    });

    chart.centerTextColor = colors.text;
    this.chartInstance = chart;
    return chart;
  },

  /**
   * Update chart data with current statistics
   * @param {Object} stats - Statistics object
   */
  updateChart(stats) {
    const chart = this.getChart();
    if (!chart) return;

    chart.data.datasets[0].data = [stats.active, stats.completed];
    chart.update();
  },

  /**
   * Refresh theme-dependent chart colors
   */
  applyTheme() {
    const chart = this.chartInstance;
    if (!chart) return;

    const colors = this.themeColors();
    chart.options.plugins.legend.labels.color = colors.text;
    chart.options.plugins.title.color = colors.text;
    chart.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
    chart.options.plugins.tooltip.titleColor = colors.text;
    chart.options.plugins.tooltip.bodyColor = colors.text;
    chart.options.plugins.tooltip.borderColor = colors.grid;
    chart.centerTextColor = colors.text;
    chart.update();
  },

  /**
   * Re-apply theme colors and data (called on theme change)
   */
  refreshChart() {
    if (!this.chartInstance) return;
    this.applyTheme();
    this.updateChart(TaskApp.getStatistics());
  },
};
