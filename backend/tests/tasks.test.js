import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { api, createUser, stop } from './helpers.js';

let asha;
let ravi;

const create = (headers, body) => api.post('/api/tasks').set(headers).send({ due_date: '2030-01-15', ...body });

before(async () => {
  asha = await createUser('asha@example.com');
  ravi = await createUser('ravi@example.com');
});
after(stop);

test('every task route needs authentication', async () => {
  const id = 'a'.repeat(24);
  await api.get('/api/tasks').expect(401);
  await api.post('/api/tasks').send({}).expect(401);
  await api.get('/api/tasks/summary').expect(401);
  await api.get(`/api/tasks/${id}`).expect(401);
  await api.put(`/api/tasks/${id}`).send({}).expect(401);
  await api.delete(`/api/tasks/${id}`).expect(401);
});

test('create, read, update and delete a task', async () => {
  const created = await create(asha, { title: '  Write report  ' }).expect(201);
  const { task } = created.body.data;
  assert.equal(task.title, 'Write report');
  assert.equal(task.priority, 'Medium');
  assert.equal(task.status, 'Pending');
  assert.equal(task.due_date, '2030-01-15');

  await api.get(`/api/tasks/${task.id}`).set(asha).expect(200);

  const updated = await api.put(`/api/tasks/${task.id}`).set(asha).send({ status: 'Completed' }).expect(200);
  assert.equal(updated.body.data.task.status, 'Completed');
  assert.equal(updated.body.data.task.title, 'Write report');
  assert.notEqual(updated.body.data.task.updated_at, task.updated_at);

  await api.delete(`/api/tasks/${task.id}`).set(asha).expect(200);
  await api.get(`/api/tasks/${task.id}`).set(asha).expect(404);
});

test('invalid task data is rejected', async () => {
  await create(asha, { title: '   ' }).expect(400);
  await create(asha, { title: 'x', priority: 'Urgent' }).expect(400);
  await create(asha, { title: 'x', status: 'Done' }).expect(400);
  await create(asha, { title: 'x', due_date: '2030-02-31' }).expect(400);
  await create(asha, { title: 'x', due_date: undefined }).expect(400);
  await api.get('/api/tasks/not-an-id').set(asha).expect(400);
  await api.get('/api/tasks?status=Pending&status=Completed').set(asha).expect(400);
});

test("a user cannot see, change, delete or take over another user's task", async () => {
  const { task } = (await create(asha, { title: 'Private' })).body.data;

  await api.get(`/api/tasks/${task.id}`).set(ravi).expect(404);
  await api.put(`/api/tasks/${task.id}`).set(ravi).send({ title: 'Hacked' }).expect(404);
  await api.delete(`/api/tasks/${task.id}`).set(ravi).expect(404);
  assert.equal((await api.get('/api/tasks').set(ravi)).body.data.tasks.length, 0);

  // user_id in the body is ignored
  const own = (await create(ravi, { title: 'Mine', user_id: task.user_id })).body.data.task;
  assert.notEqual(own.user_id, task.user_id);
  await api.delete(`/api/tasks/${own.id}`).set(ravi).expect(200);

  const intact = await api.get(`/api/tasks/${task.id}`).set(asha).expect(200);
  assert.equal(intact.body.data.task.title, 'Private');
});

test('search, filters, sorting, pagination and summary', async () => {
  await create(ravi, { title: 'Pay rent (May)', priority: 'High', due_date: '2030-05-01' });
  await create(ravi, { title: 'Buy milk', priority: 'Low', status: 'Completed', due_date: '2030-01-01' });
  await create(ravi, { title: 'Call bank', priority: 'High', status: 'In Progress', due_date: '2030-03-01' });

  const titles = async (query) =>
    (await api.get(`/api/tasks?${query}`).set(ravi).expect(200)).body.data.tasks.map((t) => t.title);

  assert.deepEqual(await titles('search=RENT'), ['Pay rent (May)']);
  assert.deepEqual(await titles('search=(may'), ['Pay rent (May)']); // regex characters are literal
  assert.deepEqual(await titles('search=.*'), []);
  assert.deepEqual(await titles('priority=High&status=In%20Progress'), ['Call bank']);
  assert.deepEqual(await titles('sort=due_date&order=asc'), ['Buy milk', 'Call bank', 'Pay rent (May)']);
  assert.deepEqual(await titles(''), ['Call bank', 'Buy milk', 'Pay rent (May)']);
  assert.deepEqual(await titles('limit=2&page=2'), ['Pay rent (May)']);

  const { data } = (await api.get('/api/tasks/summary?today=2030-02-28').set(ravi).expect(200)).body;
  assert.equal(data.total, 3);
  assert.deepEqual(data.by_status, { Pending: 1, 'In Progress': 1, Completed: 1 });
  assert.deepEqual(data.by_priority, { Low: 1, Medium: 0, High: 2 });
  assert.deepEqual(data.deadlines.map((t) => t.title), ['Call bank']);
});
