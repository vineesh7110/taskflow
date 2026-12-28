import mongoose from 'mongoose';

export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Pending', 'In Progress', 'Completed'];

const taskSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    status: { type: String, enum: STATUSES, default: 'Pending' },
    // A calendar date, stored as midnight UTC.
    due_date: { type: Date, required: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false },
);

// Every query is scoped to one user, so user_id leads each index.
taskSchema.index({ user_id: 1, created_at: -1 });
taskSchema.index({ user_id: 1, due_date: 1 });
taskSchema.index({ user_id: 1, status: 1, priority: 1 });

taskSchema.set('toJSON', {
  transform: (_doc, { _id, ...task }) => ({
    id: _id.toString(),
    ...task,
    // Send the date without a time so that no client shifts it by its timezone.
    due_date: task.due_date.toISOString().slice(0, 10),
  }),
});

export const Task = mongoose.model('Task', taskSchema);
