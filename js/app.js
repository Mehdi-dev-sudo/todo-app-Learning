/**
 * TaskMaster - Main Application
 * Professional Task Management System
 */

const TaskApp = {
  tasks: [],
  currentFilter: 'all',
  searchQuery: '',
  lastAddedId: null,

  /**
   * Initialize the application
   */
  init() {
    Toast.init();
    ConfirmDialog.init();
    this.loadTasks();
    this.loadTheme();
    this.debouncedRender = this.debounce(() => this.render(), 120);
    this.attachEventListeners();
    this.render();
    DragDropManager.init();
  },

  /**
   * Load tasks from storage
   */
  loadTasks() {
    this.tasks = StorageManager.getTasks();
  },

  /**
   * Load theme preference (falls back to system preference)
   */
  loadTheme() {
    const stored = StorageManager.getTheme();
    const prefersDark = window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false;
    const theme = stored || (prefersDark ? 'dark' : 'light');

    document.documentElement.setAttribute('data-theme', theme);
    this.syncThemeUI(theme);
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

    // Search input (debounced render)
    document.getElementById('searchInput').addEventListener('input', e => {
      this.searchQuery = e.target.value.toLowerCase();
      this.debouncedRender();
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        this.setFilter(e.currentTarget.dataset.filter);
      });
    });

    // Clear completed
    document.getElementById('clearCompleted').addEventListener('click', () => {
      this.clearCompleted();
    });

    // Task list delegation
    const tasksList = document.getElementById('tasksList');
    tasksList.addEventListener('click', e => {
      this.handleTaskClick(e);
    });

    // Keyboard reordering (Alt/Control + Arrow keys)
    tasksList.addEventListener('keydown', e => {
      this.handleTaskKeydown(e);
    });
  },

  /**
   * Add new task
   */
  addTask() {
    const input = document.getElementById('taskInput');
    const priority = document.getElementById('taskPriority');
    const text = input.value.trim();

    if (!text) {
      input.focus();
      return;
    }

    const task = {
      id: Date.now(),
      text: text,
      completed: false,
      priority: priority.value,
      createdAt: new Date().toISOString(),
    };

    this.tasks.unshift(task);
    this.lastAddedId = task.id;
    this.saveTasks();
    this.render();
    this.lastAddedId = null;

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

      // Restore focus for keyboard users after the re-render
      const checkbox = document.querySelector(
        `.task-item[data-id="${id}"] .task-checkbox-input`
      );
      checkbox?.focus();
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
   * Start inline editing for a task
   */
  startEdit(id) {
    const item = document.querySelector(`.task-item[data-id="${id}"]`);
    const task = this.tasks.find(t => t.id === id);
    if (!item || !task) return;

    const content = item.querySelector('.task-content');
    const wrapper = document.createElement('div');
    wrapper.className = 'task-edit';
    wrapper.innerHTML = `
      <input type="text" class="task-edit-input" value="${this.escapeHtml(
        task.text
      )}" aria-label="Edit task" maxlength="280">
      <button type="button" class="btn-icon-action btn-save-edit" aria-label="Save changes">✓</button>
      <button type="button" class="btn-icon-action btn-cancel-edit" aria-label="Cancel editing">✕</button>
    `;

    content.replaceChildren(wrapper);
    item.classList.add('editing');

    const input = wrapper.querySelector('.task-edit-input');
    input.focus();
    input.select();

    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.commitEdit(id);
      } else if (e.key === 'Escape') {
        this.render();
      }
    });
  },

  /**
   * Commit the inline edit for a task
   */
  commitEdit(id) {
    const item = document.querySelector(`.task-item[data-id="${id}"]`);
    const input = item ? item.querySelector('.task-edit-input') : null;
    const task = this.tasks.find(t => t.id === id);
    if (!item || !input || !task) return;

    const text = input.value.trim();
    if (!text) {
      input.focus();
      this.showNotification('Task cannot be empty', 'error');
      return;
    }

    task.text = text;
    this.saveTasks();
    this.render();
    this.showNotification('Task updated! ✏️');
  },

  /**
   * Reorder tasks by id (used by drag & drop)
   */
  reorderTasks(movedId, dropId) {
    if (movedId === dropId) return;

    const filtered = this.getFilteredTasks();
    const fromIndex = filtered.findIndex(t => t.id === movedId);
    const toIndex = filtered.findIndex(t => t.id === dropId);
    if (fromIndex === -1 || toIndex === -1) return;

    const [movedTask] = this.tasks.splice(
      this.tasks.indexOf(filtered[fromIndex]),
      1
    );
    this.tasks.splice(this.tasks.indexOf(filtered[toIndex]), 0, movedTask);

    this.saveTasks();
    this.render();
    this.showNotification('Task reordered', 'info');
  },

  /**
   * Move a task by one position via keyboard
   */
  moveTask(item, direction) {
    const filtered = this.getFilteredTasks();
    const index = filtered.findIndex(t => t.id === parseInt(item.dataset.id, 10));
    const targetIndex = index + direction;
    if (index === -1 || targetIndex < 0 || targetIndex >= filtered.length) return;

    const [movedTask] = this.tasks.splice(
      this.tasks.indexOf(filtered[index]),
      1
    );
    this.tasks.splice(this.tasks.indexOf(filtered[targetIndex]), 0, movedTask);

    this.saveTasks();
    this.render();

    // Restore focus to the moved task
    const movedItem = document.querySelector(
      `.task-item[data-id="${movedTask.id}"]`
    );
    if (movedItem) movedItem.focus();

    this.showNotification('Task reordered', 'info');
  },

  /**
   * Clear completed tasks (with confirmation dialog)
   */
  clearCompleted() {
    const completedCount = this.tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
      this.showNotification('No completed tasks to clear!', 'info');
      return;
    }

    ConfirmDialog.open({
      title: 'Clear completed tasks?',
      message: `This will permanently delete ${completedCount} completed task(s). This action cannot be undone.`,
      confirmLabel: 'Clear',
      onConfirm: () => {
        this.tasks = StorageManager.clearCompleted();
        this.render();
        this.showNotification(`${completedCount} task(s) cleared! 🧹`);
      },
    });
  },

  /**
   * Set current filter
   */
  setFilter(filter) {
    this.currentFilter = filter;

    document.querySelectorAll('.filter-btn').forEach(btn => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    this.render();
  },

  /**
   * Get filtered tasks based on current filter and search
   */
  getFilteredTasks() {
    let filtered = this.tasks;

    if (this.currentFilter === 'active') {
      filtered = filtered.filter(t => !t.completed);
    } else if (this.currentFilter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }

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

    const taskId = parseInt(taskItem.dataset.id, 10);

    if (e.target.closest('.task-checkbox-input')) {
      this.toggleTask(taskId);
    } else if (e.target.closest('.btn-delete')) {
      this.deleteTask(taskId);
    } else if (e.target.closest('.btn-edit')) {
      this.startEdit(taskId);
    } else if (e.target.closest('.btn-save-edit')) {
      this.commitEdit(taskId);
    } else if (e.target.closest('.btn-cancel-edit')) {
      this.render();
    }
  },

  /**
   * Handle keyboard navigation on the task list
   */
  handleTaskKeydown(e) {
    // Skip while editing inline
    if (e.target.classList.contains('task-edit-input')) return;

    const item = e.target.closest('.task-item');
    if (!item) return;

    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (e.altKey || e.ctrlKey) {
        e.preventDefault();
        this.moveTask(item, e.key === 'ArrowUp' ? -1 : 1);
      }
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
    const currentTheme =
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'dark'
        : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    StorageManager.saveTheme(newTheme);
    this.syncThemeUI(newTheme);

    // Update chart colors
    ChartManager.refreshChart();
  },

  /**
   * Sync theme toggle button and meta tag with the active theme
   */
  syncThemeUI(theme) {
    const isDark = theme === 'dark';
    const button = document.getElementById('themeToggle');

    button.setAttribute('aria-pressed', String(isDark));
    button.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#0f172a' : '#6366f1');
  },

  /**
   * Show notification toast
   */
  showNotification(message, type = 'success') {
    Toast.show(message, type);
  },

  /**
   * Debounce a function call
   */
  debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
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

    this.updateFilterCounts(stats);
    ChartManager.updateChart(stats);
  },

  /**
   * Update the count shown on each filter button
   */
  updateFilterCounts(stats) {
    const counts = {
      all: stats.total,
      active: stats.active,
      completed: stats.completed,
    };

    document.querySelectorAll('.filter-btn').forEach(btn => {
      const count = btn.querySelector('.filter-count');
      if (count) count.textContent = counts[btn.dataset.filter] ?? 0;
    });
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
      .map(task => this.buildTaskItem(task))
      .join('');

    DragDropManager.makeTasksDraggable();
  },

  /**
   * Build a single task item's markup
   */
  buildTaskItem(task) {
    const isNew = task.id === this.lastAddedId;
    return `
      <div class="task-item ${task.completed ? 'completed' : ''}${
        isNew ? ' task-item-enter' : ''
      }"
           data-id="${task.id}"
           data-priority="${task.priority}"
           tabindex="0"
           aria-label="Task: ${this.escapeHtml(
             task.text
           )}. Press Alt with arrow keys to reorder.">
        <span class="drag-handle" title="Drag to reorder" aria-hidden="true"></span>
        <label class="task-checkbox">
          <input type="checkbox" class="task-checkbox-input" aria-label="Mark as complete"${
            task.completed ? ' checked' : ''
          }>
          <span class="task-checkbox-box" aria-hidden="true"></span>
        </label>
        <div class="task-content">
          <span class="task-text">${this.escapeHtml(task.text)}</span>
          <div class="task-meta">
            <span class="task-priority-badge ${task.priority}">${this.priorityLabel(
      task.priority
    )}</span>
            <span class="task-date">${this.formatDate(task.createdAt)}</span>
          </div>
        </div>
        <div class="task-actions">
          <button type="button" class="btn-icon-action btn-edit" aria-label="Edit task">✏️</button>
          <button type="button" class="btn-icon-action btn-delete" aria-label="Delete task">🗑️</button>
        </div>
      </div>
    `;
  },

  /**
   * Render empty state with context-aware messaging
   */
  renderEmptyState() {
    const emptyState = document.getElementById('emptyState');
    const filteredTasks = this.getFilteredTasks();

    if (filteredTasks.length > 0) {
      emptyState.classList.add('hidden');
      return;
    }

    emptyState.classList.remove('hidden');

    const icon = emptyState.querySelector('.empty-icon');
    const title = document.getElementById('emptyTitle');
    const message = document.getElementById('emptyMessage');

    if (this.tasks.length === 0) {
      icon.textContent = '📝';
      title.textContent = 'No tasks yet';
      message.textContent = 'Add your first task to get started';
    } else {
      icon.textContent = '🔍';
      title.textContent = 'No matching tasks';
      message.textContent = 'Try changing your search or filter.';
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
   * Human-readable priority label
   */
  priorityLabel(priority) {
    return (
      {
        low: 'Low',
        medium: 'Medium',
        high: 'High',
      }[priority] || priority
    );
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
