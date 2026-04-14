'use strict';

const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// In-memory data store
let tasks = [
  { id: 1, title: '学习 Node.js', completed: false, createdAt: new Date().toISOString() },
  { id: 2, title: '构建 REST API', completed: true, createdAt: new Date().toISOString() },
  { id: 3, title: '完成全栈项目', completed: false, createdAt: new Date().toISOString() },
];
let nextId = 4;

// GET /api/tasks - 获取所有任务
app.get('/api/tasks', (req, res) => {
  res.json({ success: true, data: tasks });
});

// GET /api/tasks/:id - 获取单个任务
app.get('/api/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ success: false, message: '任务不存在' });
  }
  res.json({ success: true, data: task });
});

// POST /api/tasks - 创建任务
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ success: false, message: '任务标题不能为空' });
  }
  const task = {
    id: nextId++,
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  res.status(201).json({ success: true, data: task });
});

// PUT /api/tasks/:id - 更新任务
app.put('/api/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: '任务不存在' });
  }
  const { title, completed } = req.body;
  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ success: false, message: '任务标题不能为空' });
    }
    tasks[index].title = title.trim();
  }
  if (completed !== undefined) {
    tasks[index].completed = Boolean(completed);
  }
  res.json({ success: true, data: tasks[index] });
});

// DELETE /api/tasks/:id - 删除任务
app.delete('/api/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: '任务不存在' });
  }
  tasks.splice(index, 1);
  res.json({ success: true, message: '任务已删除' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: '服务运行正常', timestamp: new Date().toISOString() });
});

// Start server (only when not in test mode)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`全栈任务管理 API 已启动: http://localhost:${PORT}`);
  });
}

module.exports = { app };
