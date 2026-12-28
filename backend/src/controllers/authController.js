import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendPasswordResetEmail } from '../utils/mailer.js';
import { createResetToken, hashResetToken, signToken } from '../utils/token.js';

const SALT_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;
const DUPLICATE_KEY = 11000;

// Compared against when the email is unknown, so both cases take equally long.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', SALT_ROUNDS);

export async function register(req, res) {
  const { name, email, password } = req.valid.body;
  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  let user;
  try {
    // The unique index decides, so two simultaneous requests cannot both succeed.
    user = await User.create({ name, email, password: hash });
  } catch (err) {
    if (err.code !== DUPLICATE_KEY) throw err;
    const message = 'An account with this email already exists';
    throw new ApiError(409, message, [{ field: 'email', message }]);
  }

  res.status(201).json({ success: true, message: 'Account created. You can now log in.', data: { user } });
}

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ email }).select('+password');
  const passwordMatches = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  // One message for both cases, so the API does not reveal which emails exist.
  if (!user || !passwordMatches) throw new ApiError(401, 'Incorrect email or password');

  res.json({ success: true, message: 'Logged in', data: { token: signToken(user._id), user } });
}

export function profile(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

export async function forgotPassword(req, res) {
  if (env.isProduction && !env.mailEnabled) {
    throw new ApiError(503, 'Password reset by email is not available right now');
  }

  const token = createResetToken();
  const user = await User.findOneAndUpdate(
    { email: req.valid.body.email },
    { reset_token_hash: hashResetToken(token), reset_token_expires: new Date(Date.now() + RESET_TOKEN_TTL_MS) },
  );

  if (user) {
    // Not awaited: the response time must not reveal whether the account exists.
    sendPasswordResetEmail(user, `${env.clientOrigins[0]}/reset-password/${token}`).catch((err) =>
      console.error('Could not send the password reset email:', err.message),
    );
  }

  res.json({ success: true, message: 'If an account uses this email, a reset link is on its way.' });
}

export async function resetPassword(req, res) {
  const { token, password } = req.valid.body;
  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  // Matching and clearing the token in one operation makes each link single-use.
  const user = await User.findOneAndUpdate(
    { reset_token_hash: hashResetToken(token), reset_token_expires: { $gt: new Date() } },
    {
      $set: { password: hash, password_changed_at: new Date() },
      $unset: { reset_token_hash: 1, reset_token_expires: 1 },
    },
  );
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired');

  res.json({ success: true, message: 'Password updated. You can now log in.' });
}
