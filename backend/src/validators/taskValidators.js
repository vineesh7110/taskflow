import { z } from 'zod';
import { PRIORITIES, STATUSES } from '../models/Task.js';

const priority = z.enum(PRIORITIES, { error: `Priority must be one of: ${PRIORITIES.join(', ')}` });
const status = z.enum(STATUSES, { error: `Status must be one of: ${STATUSES.join(', ')}` });
const calendarDate = z.iso.date('Enter a valid date (YYYY-MM-DD)').transform((value) => new Date(value));

const params = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid task id'),
});

// Unknown keys such as user_id are stripped by z.object, so ownership cannot be reassigned.
const taskBody = z.object({
  title: z.string({ error: 'Title is required' }).trim().min(1, 'Title is required').max(120, 'Title must be at most 120 characters'),
  description: z.string({ error: 'Description must be text' }).trim().max(2000, 'Description must be at most 2000 characters').optional(),
  priority: priority.optional(),
  status: status.optional(),
  due_date: calendarDate,
});

export const createTaskSchema = { body: taskBody };

export const updateTaskSchema = {
  params,
  body: taskBody.partial().refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update'),
};

export const taskIdSchema = { params };

export const listTasksSchema = {
  query: z.object({
    search: z.string({ error: 'Search must be text' }).trim().max(120, 'Search is too long').optional(),
    status: status.optional(),
    priority: priority.optional(),
    sort: z.enum(['created_at', 'due_date'], { error: 'Sort must be created_at or due_date' }).default('created_at'),
    order: z.enum(['asc', 'desc'], { error: 'Order must be asc or desc' }).default('desc'),
    page: z.coerce.number().int().min(1).max(100_000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
};

export const summarySchema = {
  // The caller's local date: "today" on the server may be another day for the user.
  query: z.object({
    today: calendarDate.default(() => new Date(new Date().toISOString().slice(0, 10))),
  }),
};
