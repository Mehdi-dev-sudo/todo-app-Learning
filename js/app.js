/**
 * TaskMaster - Main Application
 * Professional Task Management System
 */

const TaskApp = {
  tasks: [],
  currentFilter: 'all',
  searchQuery: '',

  /**
   * Initialize the application
   */
  init() {
    this.loadTasks();
    this.loadTheme();
    this.attachEventListeners();
    this.render();
    DragDropManager.init();

    console.log('TaskMaster initialized successfully! 🚀');
  },

  /**
   * Load tasks from storage
   */
  loadTasks() {
    this.tasks = StorageManager.getTasks();
  },

  /**
   * Load theme preference
   */
  loadTheme() {
    const theme = StorageManager.getTheme();
    document.documentElement.setAttribute('data-theme', theme);
  },

  /**
   * Attach all event listeners
   */
  attachEventListeners() {
    // Task form submission
    document.getElementById('taskForm').addEventListener('submit', e => {
      e.preventDefault();
      this.addTask();
    });

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', () => {
      this.toggleTheme();
    });

    // Search input
    document.getElementById('searchInput').addEventListener('input', e => {
      this.searchQuery = e.target.value.toLowerCase();
      this.render();
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        this.setFilter(e.target.dataset.filter);
      });
    });

    // Clear completed
    document.getElementById('clearCompleted').addEventListener('click', () => {
      this.clearCompleted();
    });

    // Task list delegation
    document.getElementById('tasksList').addEventListener('click', e => {
      this.handleTaskClick(e);
    });
  },

  /**
   * Add new task
   */
  addTask() {
    const input = document.getElementById('taskInput');
    const priority = document.getElementById('taskPriority');
    const text = input.value.trim();

    if (!text) return;

    const task = {
      id: Date.now(),
      text: text,
      completed: false,
      priority: priority.value,
      createdAt: new Date().toISOString(),
    };

    this.tasks.unshift(task);
    this.saveTasks();
    this.render();

    // Reset form
    input.value = '';
    input.focus();

    // Success feedback
    this.showNotification('Task added successfully! ✅');
  },

  /**
   * Toggle task completion
   */
  toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.render();
    }
  },

  /**
   * Delete task
   */
  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveTasks();
    this.render();
    this.showNotification('Task deleted! 🗑️');
  },

  /**
   * Edit task
   */
  editTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;

    const newText = prompt('Edit task:', task.text);
    if (newText && newText.trim()) {
      task.text = newText.trim();
      this.saveTasks();
      this.render();
      this.showNotification('Task updated! ✏️');
    }
  },

  /**
   * Reorder tasks (for drag & drop)
   */
  reorderTasks(fromIndex, toIndex) {
    const filteredTasks = this.getFilteredTasks();
    const [movedTask] = this.tasks.splice(
      this.tasks.indexOf(filteredTasks[fromIndex]),
      1
    );
    this.tasks.splice(this.tasks.indexOf(filteredTasks[toIndex]), 0, movedTask);

    this.saveTasks();
    this.render();
  },

  /**
   * Clear completed tasks
   */
  clearCompleted() {
    const completedCount = this.tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
      this.showNotification('No completed tasks to clear!');
      return;
    }

    if (confirm(`Delete ${completedCount} completed task(s)?`)) {
      this.tasks = StorageManager.clearCompleted();
      this.render();
      this.showNotification(`${completedCount} task(s) cleared! 🧹`);
    }
  },

  /**
   * Set current filter
   */
  setFilter(filter) {
    this.currentFilter = filter;

    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });

    this.render();
  },

  /**
   * Get filtered tasks based on current filter and search
   */
  getFilteredTasks() {
    let filtered = this.tasks;

    // Apply status filter
    if (this.currentFilter === 'active') {
      filtered = filtered.filter(t => !t.completed);
    } else if (this.currentFilter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }

    // Apply search filter
    if (this.searchQuery) {
      filtered = filtered.filter(t =>
        t.text.toLowerCase().includes(this.searchQuery)
      );
    }

    return filtered;
  },

  /**
   * Get statistics
   */
  getStatistics() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    const active = total - completed;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, active, progress };
  },

  /**
   * Handle task list clicks (event delegation)
   */
  handleTaskClick(e) {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    const taskId = parseInt(taskItem.dataset.id);

    if (e.target.classList.contains('task-checkbox')) {
      this.toggleTask(taskId);
    } else if (e.target.closest('.btn-delete')) {
      this.deleteTask(taskId);
    } else if (e.target.closest('.btn-edit')) {
      this.editTask(taskId);
    }
  },

  /**
   * Save tasks to storage
   */
  saveTasks() {
    StorageManager.saveTasks(this.tasks);
  },

  /**
   * Toggle theme
   */
  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    StorageManager.saveTheme(newTheme);

    // Update chart colors
    ChartManager.refreshChart();
  },

  /**
   * Show notification (simple toast)
   */
  showNotification(message) {
    // You can implement a toast notification here
    console.log(message);
  },

  /**
   * Render the entire UI
   */
  render() {
    this.renderStatistics();
    this.renderTasks();
    this.renderEmptyState();
  },

  /**
   * Render statistics
   */
  renderStatistics() {
    const stats = this.getStatistics();

    document.getElementById('totalTasks').textContent = stats.total;
    document.getElementById('activeTasks').textContent = stats.active;
    document.getElementById('completedTasks').textContent = stats.completed;
    document.getElementById(
      'progressPercent'
    ).textContent = `${stats.progress}%`;

    ChartManager.updateChart(stats);
  },

  /**
   * Render tasks list
   */
  renderTasks() {
    const tasksList = document.getElementById('tasksList');
    const filteredTasks = this.getFilteredTasks();

    if (filteredTasks.length === 0) {
      tasksList.innerHTML = '';
      return;
    }

    tasksList.innerHTML = filteredTasks
      .map(
        task => `
            <div class="task-item ${task.completed ? 'completed' : ''}"
                 data-id="${task.id}"
                 data-priority="${task.priority}"
                 draggable="true">
                <div class="task-checkbox"></div>
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-meta">
                        <span class="task-priority-badge ${task.priority}">${
          task.priority
        }</span>
                        <span class="task-date">${this.formatDate(
                          task.createdAt
                        )}</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn-icon-action btn-edit" title="Edit">✏️</button>
                    <button class="btn-icon-action btn-delete" title="Delete">🗑️</button>
                </div>
            </div>
        `
      )
      .join('');

    DragDropManager.makeTasksDraggable();
  },

  /**
   * Render empty state
   */
  renderEmptyState() {
    const emptyState = document.getElementById('emptyState');
    const filteredTasks = this.getFilteredTasks();

    if (filteredTasks.length === 0) {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');
    }
  },

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * Format date
   */
  formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  },
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  TaskApp.init();
});
