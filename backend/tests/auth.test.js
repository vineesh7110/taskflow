import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import jwt from 'jsonwebtoken';
import { api, createUser, hashResetToken, PASSWORD, registration, stop, User } from './helpers.js';

after(stop);

test('register stores a bcrypt hash and never returns the password', async () => {
  const res = await api.post('/api/auth/register').send(registration('Asha@Example.com')).expect(201);
  assert.deepEqual(Object.keys(res.body.data.user).sort(), ['created_at', 'email', 'id', 'name']);
  assert.equal(res.body.data.user.email, 'asha@example.com');

  const user = await User.findOne({ email: 'asha@example.com' }).select('+password');
  assert.match(user.password, /^\$2[aby]\$12\$/);
});

test('register rejects duplicates, including a different letter case', async () => {
  const res = await api.post('/api/auth/register').send(registration('ASHA@example.com')).expect(409);
  assert.equal(res.body.errors[0].field, 'email');
});

test('simultaneous registrations create only one account', async () => {
  const send = () => api.post('/api/auth/register').send(registration('race@example.com'));
  const statuses = (await Promise.all([send(), send(), send()])).map((r) => r.status).sort();
  assert.deepEqual(statuses, [201, 409, 409]);
});

test('register validates every field', async () => {
  const empty = await api.post('/api/auth/register').send({}).expect(400);
  assert.deepEqual(empty.body.errors.map((e) => e.field).sort(), ['confirm_password', 'email', 'name', 'password']);

  await api.post('/api/auth/register').send(registration('not-an-email')).expect(400);
  await api.post('/api/auth/register').send(registration('a@example.com', { password: 'short', confirm_password: 'short' })).expect(400);
  const mismatch = await api.post('/api/auth/register').send(registration('a@example.com', { confirm_password: 'different-1' })).expect(400);
  assert.equal(mismatch.body.errors[0].field, 'confirm_password');
});

test('login gives the same answer for a wrong password and an unknown email', async () => {
  const wrong = await api.post('/api/auth/login').send({ email: 'asha@example.com', password: 'nope' }).expect(401);
  const unknown = await api.post('/api/auth/login').send({ email: 'ghost@example.com', password: 'nope' }).expect(401);
  assert.deepEqual(wrong.body, unknown.body);
});

test('login refuses NoSQL operator objects', async () => {
  await api.post('/api/auth/login').send({ email: { $ne: null }, password: { $ne: null } }).expect(400);
});

test('profile needs a valid token', async () => {
  const headers = await createUser('profile@example.com');
  const res = await api.get('/api/auth/profile').set(headers).expect(200);
  assert.equal(res.body.data.user.email, 'profile@example.com');

  await api.get('/api/auth/profile').expect(401);
  await api.get('/api/auth/profile').set('Authorization', 'Bearer nonsense').expect(401);

  const { sub } = jwt.decode(headers.Authorization.slice(7));
  const forged = jwt.sign({ sub }, 'another-secret-that-is-also-32-characters');
  await api.get('/api/auth/profile').set('Authorization', `Bearer ${forged}`).expect(401);
  const expired = jwt.sign({ sub }, process.env.JWT_SECRET, { expiresIn: -1 });
  await api.get('/api/auth/profile').set('Authorization', `Bearer ${expired}`).expect(401);
});

test('forgot password does not reveal whether an account exists', async () => {
  const known = await api.post('/api/auth/forgot-password').send({ email: 'asha@example.com' }).expect(200);
  const unknown = await api.post('/api/auth/forgot-password').send({ email: 'ghost@example.com' }).expect(200);
  assert.deepEqual(known.body, unknown.body);
});

test('reset links work once, expire, and end older sessions', async () => {
  const headers = await createUser('reset@example.com');
  const token = 'a'.repeat(64);
  const body = { token, password: 'brand-new-pass', confirm_password: 'brand-new-pass' };
  const setToken = (expires) =>
    User.updateOne({ email: 'reset@example.com' }, { reset_token_hash: hashResetToken(token), reset_token_expires: expires });

  await setToken(new Date(Date.now() - 1000));
  await api.post('/api/auth/reset-password').send(body).expect(400);

  await setToken(new Date(Date.now() + 60_000));
  await new Promise((resolve) => setTimeout(resolve, 1100)); // JWT timestamps have one-second precision
  await api.post('/api/auth/reset-password').send(body).expect(200);
  await api.post('/api/auth/reset-password').send(body).expect(400);

  await api.get('/api/auth/profile').set(headers).expect(401);
  await api.post('/api/auth/login').send({ email: 'reset@example.com', password: PASSWORD }).expect(401);
  await api.post('/api/auth/login').send({ email: 'reset@example.com', password: 'brand-new-pass' }).expect(200);
});

test('malformed JSON and unknown routes get clean JSON errors', async () => {
  const bad = await api.post('/api/auth/login').set('Content-Type', 'application/json').send('{oops').expect(400);
  assert.equal(bad.body.message, 'Request body is not valid JSON');
  await api.get('/api/nothing').expect(404);
});
