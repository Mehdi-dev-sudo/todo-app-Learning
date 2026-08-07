/**
 * ConfirmDialog - Accessible confirmation modal
 * Provides focus management, Escape-to-close and a basic focus trap.
 */

const ConfirmDialog = {
  element: null,
  onConfirm: null,
  lastFocused: null,

  /**
   * Initialize modal element and bind events
   */
  init() {
    this.element = document.getElementById('confirmModal');
    if (!this.element) return;

    this.element
      .querySelectorAll('[data-modal-close]')
      .forEach(el => el.addEventListener('click', () => this.close()));

    this.element
      .querySelector('#confirmAction')
      .addEventListener('click', () => {
        const callback = this.onConfirm;
        this.close();
        if (callback) callback();
      });

    document.addEventListener('keydown', e => this.handleKeydown(e));
  },

  /**
   * Open the modal with custom content
   * @param {Object} options
   * @param {string} options.title - Modal heading
   * @param {string} options.message - Body text
   * @param {string} [options.confirmLabel] - Confirm button label
   * @param {Function} options.onConfirm - Callback invoked on confirm
   */
  open({ title, message, confirmLabel = 'Confirm', onConfirm }) {
    if (!this.element) return;

    this.lastFocused = document.activeElement;
    this.onConfirm = onConfirm;

    this.element.querySelector('#modalTitle').textContent = title;
    this.element.querySelector('#modalMessage').textContent = message;
    this.element.querySelector('#confirmAction').textContent = confirmLabel;

    this.element.hidden = false;
    requestAnimationFrame(() => this.element.classList.add('open'));

    // Move focus into the dialog (first focusable control)
    this.element.querySelector('#confirmAction')?.focus();
  },

  /**
   * Close the modal and restore focus
   */
  close() {
    if (!this.element || this.element.hidden) return;

    this.element.classList.remove('open');
    this.element.hidden = true;
    this.onConfirm = null;

    if (this.lastFocused) {
      this.lastFocused.focus();
      this.lastFocused = null;
    }
  },

  /**
   * Whether the dialog is currently visible
   */
  isOpen() {
    return !!this.element && !this.element.hidden;
  },

  /**
   * Handle Escape-to-close and Tab focus trapping
   */
  handleKeydown(e) {
    if (!this.isOpen()) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      this.close();
      return;
    }

    if (e.key === 'Tab') {
      const focusables = this.element.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const list = Array.from(focusables).filter(
        el => !el.disabled && el.offsetParent !== null
      );
      if (list.length === 0) return;

      const first = list[0];
      const last = list[list.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  },
};
