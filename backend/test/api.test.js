'use strict';

/**
 * Simple API tests for the task management backend.
 * Run with: node test/api.test.js
 */

const http = require('http');
const { app } = require('../server');

let server;
let baseUrl;
let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passed++;
  } else {
    console.error(`  ✗ ${message}`);
    failed++;
  }
}

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('\n全栈任务管理 API 测试\n');

  // Health check
  console.log('健康检查:');
  const health = await request('GET', '/api/health');
  assert(health.status === 200, '返回 200 状态');
  assert(health.body.success === true, '返回成功状态');

  // GET all tasks
  console.log('\n获取所有任务:');
  const all = await request('GET', '/api/tasks');
  assert(all.status === 200, '返回 200 状态');
  assert(Array.isArray(all.body.data), '返回任务数组');
  assert(all.body.data.length >= 3, '包含初始任务');

  // POST create task
  console.log('\n创建新任务:');
  const created = await request('POST', '/api/tasks', { title: '测试任务' });
  assert(created.status === 201, '返回 201 状态');
  assert(created.body.data.title === '测试任务', '任务标题正确');
  assert(created.body.data.completed === false, '新任务默认未完成');
  const newId = created.body.data.id;

  // POST validation
  console.log('\n创建任务验证:');
  const bad = await request('POST', '/api/tasks', { title: '' });
  assert(bad.status === 400, '空标题返回 400');

  // GET single task
  console.log('\n获取单个任务:');
  const single = await request('GET', `/api/tasks/${newId}`);
  assert(single.status === 200, '返回 200 状态');
  assert(single.body.data.id === newId, '任务 ID 正确');

  // PUT update task
  console.log('\n更新任务:');
  const updated = await request('PUT', `/api/tasks/${newId}`, { completed: true });
  assert(updated.status === 200, '返回 200 状态');
  assert(updated.body.data.completed === true, '任务已标记为完成');

  // PUT update title
  const renamed = await request('PUT', `/api/tasks/${newId}`, { title: '已更新任务' });
  assert(renamed.status === 200, '返回 200 状态');
  assert(renamed.body.data.title === '已更新任务', '任务标题已更新');

  // DELETE task
  console.log('\n删除任务:');
  const deleted = await request('DELETE', `/api/tasks/${newId}`);
  assert(deleted.status === 200, '返回 200 状态');

  // Verify deleted
  const notFound = await request('GET', `/api/tasks/${newId}`);
  assert(notFound.status === 404, '删除后返回 404');

  // Summary
  console.log(`\n测试结果: ${passed} 通过, ${failed} 失败\n`);
  server.close();
  process.exit(failed > 0 ? 1 : 0);
}

server = app.listen(0, () => {
  const { port } = server.address();
  baseUrl = `http://localhost:${port}`;
  runTests().catch((err) => {
    console.error('测试出错:', err);
    server.close();
    process.exit(1);
  });
});
