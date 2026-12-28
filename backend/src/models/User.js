import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    // bcrypt hash. `select: false` keeps it out of every query that does not ask for it.
    password: { type: String, required: true, select: false },
    password_changed_at: { type: Date },
    reset_token_hash: { type: String, select: false, index: { sparse: true } },
    reset_token_expires: { type: Date, select: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false }, versionKey: false },
);

// Explicit allow-list: new fields stay private until they are added here.
userSchema.set('toJSON', {
  transform: (_doc, ret) => ({
    id: ret._id.toString(),
    name: ret.name,
    email: ret.email,
    created_at: ret.created_at,
  }),
});

export const User = mongoose.model('User', userSchema);
