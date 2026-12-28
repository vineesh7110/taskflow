import { PRIORITIES, STATUSES, Task } from '../models/Task.js';
import { ApiError } from '../utils/ApiError.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const DUE_SOON_DAYS = 2;
const MAX_DEADLINES = 20;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every lookup includes the owner, so another user's task looks the same as a missing one. */
const ownTask = (req) => ({ _id: req.valid.params.id, user_id: req.user._id });

const orNotFound = (task) => {
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
};

export async function createTask(req, res) {
  const task = await Task.create({ ...req.valid.body, user_id: req.user._id });
  res.status(201).json({ success: true, message: 'Task created', data: { task } });
}

export async function listTasks(req, res) {
  const { search, status, priority, sort, order, page, limit } = req.valid.query;

  const filter = { user_id: req.user._id };
  if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const direction = order === 'asc' ? 1 : -1;
  const [tasks, total] = await Promise.all([
    Task.find(filter)
      // _id breaks ties, which keeps pages stable when many tasks share a date.
      .sort({ [sort]: direction, _id: direction })
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: { tasks, pagination: { page, limit, total, total_pages: Math.max(1, Math.ceil(total / limit)) } },
  });
}

/** Totals for the dashboard cards and charts, plus unfinished tasks that are overdue or due soon. */
export async function getSummary(req, res) {
  const user_id = req.user._id;
  const dueSoonLimit = new Date(req.valid.query.today.getTime() + DUE_SOON_DAYS * DAY_MS);

  const [groups, deadlines] = await Promise.all([
    Task.aggregate([
      { $match: { user_id } },
      { $group: { _id: { status: '$status', priority: '$priority' }, count: { $sum: 1 } } },
    ]),
    Task.find({ user_id, status: { $ne: 'Completed' }, due_date: { $lte: dueSoonLimit } })
      .sort({ due_date: 1, _id: 1 })
      .limit(MAX_DEADLINES),
  ]);

  const countBy = (key, values) =>
    Object.fromEntries(
      values.map((value) => [
        value,
        groups.filter((g) => g._id[key] === value).reduce((sum, g) => sum + g.count, 0),
      ]),
    );

  res.json({
    success: true,
    data: {
      total: groups.reduce((sum, g) => sum + g.count, 0),
      by_status: countBy('status', STATUSES),
      by_priority: countBy('priority', PRIORITIES),
      deadlines,
    },
  });
}

export async function getTask(req, res) {
  const task = orNotFound(await Task.findOne(ownTask(req)));
  res.json({ success: true, data: { task } });
}

export async function updateTask(req, res) {
  const task = orNotFound(
    await Task.findOneAndUpdate(
      ownTask(req),
      { $set: req.valid.body },
      { returnDocument: 'after', runValidators: true },
    ),
  );
  res.json({ success: true, message: 'Task updated', data: { task } });
}

export async function deleteTask(req, res) {
  orNotFound(await Task.findOneAndDelete(ownTask(req)));
  res.json({ success: true, message: 'Task deleted' });
}
