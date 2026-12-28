// Runs the API against a temporary in-memory MongoDB: no database install needed.
// All data is lost when the process stops.
import crypto from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri('taskflow');
process.env.JWT_SECRET ||= crypto.randomBytes(48).toString('hex');

await import('../src/server.js');
