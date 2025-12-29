/**
 * Drag & Drop Manager - Pure Vanilla JS Implementation
 */

const DragDropManager = {
  draggedElement: null,
  draggedIndex: null,

  /**
   * Initialize drag and drop for all task items
   */
  init() {
    this.attachEventListeners();
  },

  /**
   * Attach event listeners to task list
   */
  attachEventListeners() {
    const tasksList = document.getElementById('tasksList');
    if (!tasksList) return;

    // Event delegation for better performance
    tasksList.addEventListener('dragstart', this.handleDragStart.bind(this));
    tasksList.addEventListener('dragend', this.handleDragEnd.bind(this));
    tasksList.addEventListener('dragover', this.handleDragOver.bind(this));
    tasksList.addEventListener('drop', this.handleDrop.bind(this));
    tasksList.addEventListener('dragenter', this.handleDragEnter.bind(this));
    tasksList.addEventListener('dragleave', this.handleDragLeave.bind(this));
  },

  /**
   * Handle drag start
   */
  handleDragStart(e) {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    this.draggedElement = taskItem;
    this.draggedIndex = Array.from(taskItem.parentNode.children).indexOf(
      taskItem
    );

    taskItem.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', taskItem.innerHTML);
  },

  /**
   * Handle drag end
   */
  handleDragEnd(e) {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    taskItem.classList.remove('dragging');

    // Remove all drag-over classes
    document.querySelectorAll('.task-item').forEach(item => {
      item.classList.remove('drag-over');
    });

    this.draggedElement = null;
    this.draggedIndex = null;
  },

  /**
   * Handle drag over
   */
  handleDragOver(e) {
    if (e.preventDefault) {
      e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    return false;
  },

  /**
   * Handle drag enter
   */
  handleDragEnter(e) {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem || taskItem === this.draggedElement) return;

    taskItem.classList.add('drag-over');
  },

  /**
   * Handle drag leave
   */
  handleDragLeave(e) {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    taskItem.classList.remove('drag-over');
  },

  /**
   * Handle drop
   */
  handleDrop(e) {
    if (e.stopPropagation) {
      e.stopPropagation();
    }

    const dropTarget = e.target.closest('.task-item');
    if (!dropTarget || dropTarget === this.draggedElement) return;

    const dropIndex = Array.from(dropTarget.parentNode.children).indexOf(
      dropTarget
    );

    // Reorder tasks in the app
    TaskApp.reorderTasks(this.draggedIndex, dropIndex);

    return false;
  },

  /**
   * Make all task items draggable
   */
  makeTasksDraggable() {
    document.querySelectorAll('.task-item').forEach(item => {
      item.setAttribute('draggable', 'true');
    });
  },
};
