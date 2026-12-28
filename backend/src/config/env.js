import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//, 'must be a mongodb:// or mongodb+srv:// URL'),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().regex(/^\d+[smhd]$/, 'must look like 30m, 12h or 1d').default('1d'),
  CLIENT_URL: z.string().min(1).default('http://localhost:5173'),
  BREVO_API_KEY: z.string().optional(),
  MAIL_FROM: z.string().optional(),
});

const result = schema.safeParse(process.env);
if (!result.success) {
  // Report variable names and reasons only, never the values.
  const problems = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
  console.error(`Invalid environment configuration:\n${problems.join('\n')}`);
  process.exit(1);
}

const values = result.data;

export const env = {
  ...values,
  isProduction: values.NODE_ENV === 'production',
  isTest: values.NODE_ENV === 'test',
  clientOrigins: values.CLIENT_URL.split(',').map((url) => url.trim().replace(/\/+$/, '')).filter(Boolean),
  mailEnabled: Boolean(values.BREVO_API_KEY && values.MAIL_FROM),
};
