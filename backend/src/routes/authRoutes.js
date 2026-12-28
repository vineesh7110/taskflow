import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { accountLimiter, loginLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', accountLimiter, validate(registerSchema), auth.register);
router.post('/login', loginLimiter, validate(loginSchema), auth.login);
router.get('/profile', requireAuth, auth.profile);
router.post('/forgot-password', accountLimiter, validate(forgotPasswordSchema), auth.forgotPassword);
router.post('/reset-password', accountLimiter, validate(resetPasswordSchema), auth.resetPassword);

export default router;
