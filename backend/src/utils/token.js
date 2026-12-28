import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const ALGORITHM = 'HS256';

export const signToken = (userId) =>
  jwt.sign({}, env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: ALGORITHM,
  });

export const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET, { algorithms: [ALGORITHM] });

export const createResetToken = () => crypto.randomBytes(32).toString('hex');

/** Only the hash is stored, so a leaked database does not leak usable reset links. */
export const hashResetToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
