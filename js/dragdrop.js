/**
 * Drag & Drop Manager - Pure Vanilla JS Implementation
 * Drag is initiated from a dedicated handle; reordering is id-based
 * so it stays correct even when a filter is active.
 */

const DragDropManager = {
  draggedElement: null,
  draggedId: null,

  /**
   * Attach event listeners to task list
   */
  init() {
    const tasksList = document.getElementById('tasksList');
    if (!tasksList) return;

    // Event delegation for better performance
    tasksList.addEventListener('dragstart', e => this.handleDragStart(e));
    tasksList.addEventListener('dragend', e => this.handleDragEnd(e));
    tasksList.addEventListener('dragover', e => this.handleDragOver(e));
    tasksList.addEventListener('drop', e => this.handleDrop(e));
    tasksList.addEventListener('dragenter', e => this.handleDragEnter(e));
    tasksList.addEventListener('dragleave', e => this.handleDragLeave(e));
  },

  /**
   * Handle drag start (only from the drag handle)
   */
  handleDragStart(e) {
    const handle = e.target.closest('.drag-handle');
    if (!handle) return;

    const taskItem = handle.closest('.task-item');
    if (!taskItem) return;

    this.draggedElement = taskItem;
    this.draggedId = parseInt(taskItem.dataset.id, 10);

    taskItem.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(this.draggedId));
  },

  /**
   * Handle drag end - clean up visual state
   */
  handleDragEnd() {
    document.querySelectorAll('.task-item').forEach(item => {
      item.classList.remove('dragging', 'drag-over');
    });

    this.draggedElement = null;
    this.draggedId = null;
  },

  /**
   * Handle drag over - allow dropping
   */
  handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  },

  /**
   * Handle drag enter - highlight the target
   */
  handleDragEnter(e) {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem || taskItem === this.draggedElement) return;

    taskItem.classList.add('drag-over');
  },

  /**
   * Handle drag leave - clear highlight when leaving the item
   */
  handleDragLeave(e) {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;
    if (taskItem.contains(e.relatedTarget)) return;

    taskItem.classList.remove('drag-over');
  },

  /**
   * Handle drop - reorder tasks by id
   */
  handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();

    const taskItem = e.target.closest('.task-item');
    if (!taskItem || taskItem === this.draggedElement || this.draggedId == null)
      return;

    const dropId = parseInt(taskItem.dataset.id, 10);
    TaskApp.reorderTasks(this.draggedId, dropId);
  },

  /**
   * Make all drag handles draggable after a render
   */
  makeTasksDraggable() {
    document.querySelectorAll('.drag-handle').forEach(handle => {
      handle.setAttribute('draggable', 'true');
    });
  },
};
