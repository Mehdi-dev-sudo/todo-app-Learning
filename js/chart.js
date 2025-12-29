/**
 * Chart Manager - Handles Chart.js visualization
 */

const ChartManager = {
  chartInstance: null,

  /**
   * Initialize or update the chart
   * @param {Object} stats - Statistics object
   */
  updateChart(stats) {
    const ctx = document.getElementById('taskChart');
    if (!ctx) return;

    // Destroy existing chart
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }

    // Get theme colors
    const isDark =
      document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#f1f5f9' : '#0f172a';
    const gridColor = isDark ? '#334155' : '#e2e8f0';

    // Create new chart
    this.chartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Active', 'Completed'],
        datasets: [
          {
            data: [stats.active, stats.completed],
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
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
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
            color: textColor,
            font: {
              size: 18,
              weight: 'bold',
            },
            padding: 20,
          },
          tooltip: {
            backgroundColor: isDark ? '#1e293b' : '#ffffff',
            titleColor: textColor,
            bodyColor: textColor,
            borderColor: gridColor,
            borderWidth: 1,
            padding: 12,
            displayColors: true,
            callbacks: {
              label: function (context) {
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
        animation: {
          animateScale: true,
          animateRotate: true,
        },
      },
    });
  },

  /**
   * Update chart on theme change
   */
  refreshChart() {
    if (this.chartInstance) {
      const stats = TaskApp.getStatistics();
      this.updateChart(stats);
    }
  },
};
