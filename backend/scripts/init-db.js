// Creates the collections and indexes described in src/models. Safe to run repeatedly.
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { Task } from '../src/models/Task.js';
import { User } from '../src/models/User.js';

try {
  await connectDB();
  for (const model of [User, Task]) {
    await model.createCollection();
    await model.createIndexes();
    console.log(`${model.collection.name}: ready`);
  }
} catch (err) {
  console.error('Database initialisation failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
