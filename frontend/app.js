'use strict';

/* ===========================
   全栈任务管理 - 前端逻辑
   =========================== */

const API_BASE = 'http://localhost:3000/api';

// State
let tasks = [];
let currentFilter = 'all';

// DOM references
const addForm = document.getElementById('add-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const statusBar = document.getElementById('status-bar');
const taskFooter = document.getElementById('task-footer');
const taskCount = document.getElementById('task-count');
const clearCompleted = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');

/* ===== API helpers ===== */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || '请求失败');
  return json;
}

/* ===== Status messages ===== */
let statusTimer;
function showStatus(message, type = 'error') {
  clearTimeout(statusTimer);
  statusBar.textContent = message;
  statusBar.className = `status-bar ${type}`;
  if (type === 'success') {
    statusTimer = setTimeout(() => { statusBar.className = 'status-bar'; }, 3000);
  }
}

/* ===== Render ===== */
function getFilteredTasks() {
  if (currentFilter === 'active') return tasks.filter((t) => !t.completed);
  if (currentFilter === 'completed') return tasks.filter((t) => t.completed);
  return tasks;
}

function renderTasks() {
  const filtered = getFilteredTasks();
  taskList.innerHTML = '';

  filtered.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', task.completed ? '标记为未完成' : '标记为完成');
    checkbox.addEventListener('change', () => toggleTask(task.id, checkbox.checked));

    const title = document.createElement('span');
    title.className = `task-title${task.completed ? ' completed' : ''}`;
    title.textContent = task.title;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'task-btn edit';
    editBtn.textContent = '✏️';
    editBtn.setAttribute('aria-label', '编辑任务');
    editBtn.addEventListener('click', () => startEdit(li, task));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-btn delete';
    deleteBtn.textContent = '🗑️';
    deleteBtn.setAttribute('aria-label', '删除任务');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    li.appendChild(checkbox);
    li.appendChild(title);
    li.appendChild(actions);
    taskList.appendChild(li);
  });

  updateFooter();
}

function updateFooter() {
  const active = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;
  taskCount.textContent = `${active} 项未完成`;
  clearCompleted.textContent = `清除已完成 (${completedCount})`;
  if (tasks.length === 0) {
    taskFooter.classList.add('hidden');
  } else {
    taskFooter.classList.remove('hidden');
  }
}

/* ===== Edit inline ===== */
function startEdit(li, task) {
  const titleSpan = li.querySelector('.task-title');
  const actions = li.querySelector('.task-actions');

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-edit-input';
  input.value = task.title;
  input.maxLength = 200;

  titleSpan.replaceWith(input);
  actions.classList.add('hidden');
  input.focus();

  const finish = async () => {
    const newTitle = input.value.trim();
    if (newTitle && newTitle !== task.title) {
      await updateTask(task.id, { title: newTitle });
    } else {
      renderTasks();
    }
  };

  input.addEventListener('blur', finish);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') { input.value = task.title; input.blur(); }
  });
}

/* ===== API actions ===== */
async function loadTasks() {
  taskList.classList.add('loading');
  try {
    const res = await apiFetch('/tasks');
    tasks = res.data;
    statusBar.className = 'status-bar';
    renderTasks();
  } catch (err) {
    showStatus(`加载失败: ${err.message}`);
  } finally {
    taskList.classList.remove('loading');
  }
}

async function addTask(title) {
  try {
    const res = await apiFetch('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
    tasks.push(res.data);
    renderTasks();
    showStatus('任务已添加', 'success');
  } catch (err) {
    showStatus(`添加失败: ${err.message}`);
  }
}

async function toggleTask(id, completed) {
  try {
    const res = await apiFetch(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ completed }),
    });
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx !== -1) tasks[idx] = res.data;
    renderTasks();
  } catch (err) {
    showStatus(`更新失败: ${err.message}`);
    renderTasks(); // revert
  }
}

async function updateTask(id, updates) {
  try {
    const res = await apiFetch(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx !== -1) tasks[idx] = res.data;
    renderTasks();
    showStatus('任务已更新', 'success');
  } catch (err) {
    showStatus(`更新失败: ${err.message}`);
    renderTasks();
  }
}

async function deleteTask(id) {
  try {
    await apiFetch(`/tasks/${id}`, { method: 'DELETE' });
    tasks = tasks.filter((t) => t.id !== id);
    renderTasks();
    showStatus('任务已删除', 'success');
  } catch (err) {
    showStatus(`删除失败: ${err.message}`);
  }
}

async function clearCompletedTasks() {
  const completed = tasks.filter((t) => t.completed);
  try {
    await Promise.all(completed.map((t) => apiFetch(`/tasks/${t.id}`, { method: 'DELETE' })));
    tasks = tasks.filter((t) => !t.completed);
    renderTasks();
    showStatus(`已清除 ${completed.length} 项完成任务`, 'success');
  } catch (err) {
    showStatus(`清除失败: ${err.message}`);
    await loadTasks();
  }
}

/* ===== Event listeners ===== */
addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  if (!title) {
    showStatus('请输入任务标题');
    return;
  }
  taskInput.value = '';
  addTask(title);
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

clearCompleted.addEventListener('click', clearCompletedTasks);

// Initialize
loadTasks();
