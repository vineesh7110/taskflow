import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

// The app reads its configuration when imported, so the environment is set first and
// app modules are loaded dynamically. Tests must import app code from this file.
const mongo = await MongoMemoryServer.create();
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = mongo.getUri('taskflow_test');
process.env.JWT_SECRET = 'test-secret-that-is-longer-than-32-characters';

const { app } = await import('../src/app.js');
export const { User } = await import('../src/models/User.js');
export const { hashResetToken } = await import('../src/utils/token.js');
await mongoose.connect(process.env.MONGODB_URI);
await User.init(); // wait for the unique email index

export const api = request(app);
export const PASSWORD = 'correct-horse-1';

export const registration = (email, overrides = {}) => ({
  name: 'Test User',
  email,
  password: PASSWORD,
  confirm_password: PASSWORD,
  ...overrides,
});

export async function createUser(email) {
  await api.post('/api/auth/register').send(registration(email)).expect(201);
  const res = await api.post('/api/auth/login').send({ email, password: PASSWORD }).expect(200);
  return { Authorization: `Bearer ${res.body.data.token}` };
}

export async function stop() {
  await mongoose.disconnect();
  await mongo.stop();
}
