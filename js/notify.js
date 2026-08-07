/**
 * Toast - Accessible notification system
 * Lightweight, no dependencies, announced via an ARIA live region.
 */

const Toast = {
  region: null,
  timers: new WeakMap(),
  MAX_VISIBLE: 3,

  /**
   * Initialize the toast container
   */
  init() {
    this.region = document.getElementById('toastRegion');
  },

  /**
   * Show a toast notification
   * @param {string} message - Text to display
   * @param {string} [type] - 'success' (default), 'info' or 'error'
   * @param {number} [duration] - Display duration in ms
   */
  show(message, type = 'success', duration = 3500) {
    if (!this.region) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.textContent = message;

    this.region.appendChild(toast);

    // Keep the region compact
    while (this.region.children.length > this.MAX_VISIBLE) {
      this.region.firstElementChild.remove();
    }

    // Trigger enter transition
    requestAnimationFrame(() => toast.classList.add('show'));

    const timer = setTimeout(() => this.dismiss(toast), duration);
    this.timers.set(toast, timer);
  },

  /**
   * Dismiss a toast with an exit transition
   * @param {HTMLElement} toast
   */
  dismiss(toast) {
    const timer = this.timers.get(toast);
    if (timer) clearTimeout(timer);

    toast.classList.remove('show');
    toast.addEventListener('transitionend', () => toast.remove(), {
      once: true,
    });
    // Fallback in case the transition event never fires
    setTimeout(() => toast.remove(), 500);
  },
};
