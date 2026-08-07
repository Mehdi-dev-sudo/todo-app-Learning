/**
 * Storage Manager - LocalStorage Handler
 * Manages all data persistence operations
 */

const StorageManager = {
  STORAGE_KEY: 'taskmaster_tasks',
  THEME_KEY: 'taskmaster_theme',

  /**
   * Get all tasks from localStorage
   * @returns {Array} Array of task objects
   */
  getTasks() {
    try {
      const tasks = localStorage.getItem(this.STORAGE_KEY);
      const parsed = tasks ? JSON.parse(tasks) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Error loading tasks:', error);
      return [];
    }
  },

  /**
   * Save tasks to localStorage
   * @param {Array} tasks - Array of task objects
   */
  saveTasks(tasks) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  },

  /**
   * Get theme preference
   * @returns {string|null} 'light', 'dark' or null when unset
   */
  getTheme() {
    return localStorage.getItem(this.THEME_KEY);
  },

  /**
   * Save theme preference
   * @param {string} theme - 'light' or 'dark'
   */
  saveTheme(theme) {
    localStorage.setItem(this.THEME_KEY, theme);
  },

  /**
   * Clear all completed tasks
   * @returns {Array} Updated tasks array
   */
  clearCompleted() {
    const tasks = this.getTasks();
    const activeTasks = tasks.filter(task => !task.completed);
    this.saveTasks(activeTasks);
    return activeTasks;
  },

  /**
   * Export tasks as JSON file
   */
  exportTasks() {
    const tasks = this.getTasks();
    const dataStr = JSON.stringify(tasks, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskmaster_backup_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  },
};
