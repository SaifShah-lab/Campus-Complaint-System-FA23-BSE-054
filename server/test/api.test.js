// Automated tests. They run on a separate database (cui_complaints_test),
// which is created before the tests and removed after them.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });
process.env.DB_NAME = 'cui_complaints_test';

const { app } = await import('../src/app.js');
const { db } = await import('../src/db.js');

let setup, server, address, student, otherStudent, admin;

async function call(method, path, token, body) {
  const response = await fetch(address + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { code: response.status, data: await response.json() };
}
const login = (loginId, password) => call('POST', '/login', null, { loginId, password });

const goodComplaint = {
  categoryId: 5, location: 'CS Block, Lab 2', title: 'Wi-Fi is not working', description: 'No device can open any website in this lab.',
};

before(async () => {
  setup = await mysql.createConnection({
    host: process.env.DB_HOST, port: process.env.DB_PORT, user: process.env.DB_USER,
    password: process.env.DB_PASSWORD, multipleStatements: true,
  });
  const sql = await readFile(new URL('../../database/cui_complaints.sql', import.meta.url), 'utf8');
  await setup.query(sql.replaceAll('cui_complaints', 'cui_complaints_test'));
  server = app.listen(0);
  address = `http://127.0.0.1:${server.address().port}/api`;
  student = (await login('FA23-BSE-054', 'student123')).data.token;
  otherStudent = (await login('DEMO-STUDENT', 'student123')).data.token;
  admin = (await login('admin', 'admin123')).data.token;
});

after(async () => {
  await setup.query('DROP DATABASE cui_complaints_test');
  await setup.end();
  await db.end();
  server.close();
});

test('TC-01 student logs in with correct details', async () => {
  const { code, data } = await login('FA23-BSE-054', 'student123');
  assert.equal(code, 200);
  assert.equal(data.user.role, 'student');
  assert.equal(data.user.password_hash, undefined);
});

test('TC-02 administrator logs in with correct details', async () => {
  const { code, data } = await login('admin', 'admin123');
  assert.equal(code, 200);
  assert.equal(data.user.role, 'admin');
});

test('TC-03 negative: wrong password is refused', async () => {
  const { code, data } = await login('FA23-BSE-054', 'wrong');
  assert.equal(code, 401);
  assert.equal(data.token, undefined);
});

test('TC-04 negative: empty login form is refused', async () => {
  assert.equal((await login('', '')).code, 400);
});

test('TC-05 valid complaint is saved as Pending', async () => {
  const { code, data } = await call('POST', '/student/complaints', student, goodComplaint);
  assert.equal(code, 201);
  const mine = (await call('GET', '/student/complaints', student)).data;
  const saved = mine.find((item) => item.id === data.id);
  assert.equal(saved.title, goodComplaint.title);
  assert.equal(saved.category, 'Internet');
  assert.equal(saved.status, 'Pending');
});

test('TC-06 negative: empty complaint is refused and nothing is saved', async () => {
  const count = async () => (await call('GET', '/student/complaints', student)).data.length;
  const old = await count();
  const { code, data } = await call('POST', '/student/complaints', student, {});
  assert.equal(code, 400);
  assert.deepEqual(Object.keys(data.errors).sort(), ['categoryId', 'description', 'location', 'title']);
  assert.equal(await count(), old);
});

test('TC-07 negative: unknown category is refused', async () => {
  const { code } = await call('POST', '/student/complaints', student, { ...goodComplaint, categoryId: 99 });
  assert.equal(code, 400);
});

test('TC-08 a student cannot see complaints of another student', async () => {
  const mine = (await call('GET', '/student/complaints', student)).data.map((item) => item.id);
  const others = (await call('GET', '/student/complaints', otherStudent)).data.map((item) => item.id);
  assert.ok(mine.length > 0 && others.length > 0);
  assert.ok(mine.every((id) => !others.includes(id)));
});

test('TC-09 administrator sees complaints of all students', async () => {
  const { code, data } = await call('GET', '/admin/complaints', admin);
  assert.equal(code, 200);
  assert.ok(new Set(data.map((item) => item.reg_no)).size >= 2);
});

test('TC-10 status change by administrator reaches the student', async () => {
  const { code } = await call('PATCH', '/admin/complaints/1/status', admin, { status: 'Resolved' });
  assert.equal(code, 200);
  const mine = (await call('GET', '/student/complaints', student)).data;
  assert.equal(mine.find((item) => item.id === 1).status, 'Resolved');
});

test('TC-11 negative: invalid status and unknown complaint are refused', async () => {
  assert.equal((await call('PATCH', '/admin/complaints/1/status', admin, { status: 'Closed' })).code, 400);
  assert.equal((await call('PATCH', '/admin/complaints/9999/status', admin, { status: 'Resolved' })).code, 404);
});

test('TC-12 negative: student cannot use administrator functions', async () => {
  assert.equal((await call('GET', '/admin/complaints', student)).code, 403);
  assert.equal((await call('GET', '/admin/summary', student)).code, 403);
  assert.equal((await call('PATCH', '/admin/complaints/1/status', student, { status: 'Resolved' })).code, 403);
});

test('TC-13 negative: requests without login are refused', async () => {
  assert.equal((await call('GET', '/student/complaints')).code, 401);
  assert.equal((await call('GET', '/admin/complaints')).code, 401);
});

test('TC-14 summary numbers match the complaint list', async () => {
  const list = (await call('GET', '/admin/complaints', admin)).data;
  const { totals, categories } = (await call('GET', '/admin/summary', admin)).data;
  assert.equal(totals.total, list.length);
  assert.equal(totals.pending, list.filter((item) => item.status === 'Pending').length);
  assert.equal(totals.inProgress, list.filter((item) => item.status === 'In Progress').length);
  assert.equal(totals.resolved, list.filter((item) => item.status === 'Resolved').length);
  assert.equal(categories.length, 5);
});

test('TC-15 text with quotes and SQL words is stored as plain text', async () => {
  const title = "Lab's switch'); DROP TABLE complaints;--";
  const { code, data } = await call('POST', '/student/complaints', student, { ...goodComplaint, title });
  assert.equal(code, 201);
  const mine = (await call('GET', '/student/complaints', student)).data;
  assert.equal(mine.find((item) => item.id === data.id).title, title);
});
