import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const list = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(0).max(65535).default(5000),
  MONGODB_URI: z
    .string({ error: 'is missing' })
    .regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://')
    .refine((uri) => !/<[^>]*>/.test(uri), 'still contains a <placeholder>; put the real password in'),
  JWT_SECRET: z
    .string({ error: 'is missing' })
    .min(32, 'must be at least 32 characters')
    // The old example value was published on GitHub, so anyone could sign tokens with it.
    .refine((secret) => !secret.startsWith('tripmate_'), 'is the old public example value; generate a new one'),
  // Without a key the app works as usual and says that AI is not set up.
  GEMINI_API_KEY: z.string().trim().default(''),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-helium'),
  // Asked in this order when the first model is slow, busy or used up. On the free tier that happens a lot,
  // and every model has its own limit there.
  GEMINI_BACKUP_MODELS: z.string().default('gemini-3.1-flash-lite,gemini-3-flash-preview,gemini-3.5-flash-lite').transform(list),
  // Flight and hotel prices from Google, through serpapi.com. Without it people get links to the right search.
  SERPAPI_KEY: z.string().trim().default(''),
  // Trains and their fares, through railcore.tech. Without it people get an estimate and a link.
  RAILCORE_KEY: z.string().trim().default(''),
  // For "Forgot password" emails. Without them the link is shown in the terminal, in development only.
  GMAIL_USER: z.string().trim().default(''),
  GMAIL_APP_PASSWORD: z.string().default('').transform((value) => value.replace(/\s/g, '')), // Google shows it with spaces.
  // The address of the website, for links in emails. Vercel gives the second one by itself.
  APP_URL: z.union([z.literal(''), z.url()]).default(''),
  VERCEL_PROJECT_PRODUCTION_URL: z.string().default(''),
});

export function parseEnv(source) {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `  - ${issue.path.join('.')} ${issue.message}`);
    throw new Error(`Server settings are not valid. Check server/.env:\n${lines.join('\n')}`);
  }
  const { data } = result;
  const isProd = data.NODE_ENV === 'production';
  // Never taken from a request: then someone could have a link to their own website emailed.
  const vercelUrl = data.VERCEL_PROJECT_PRODUCTION_URL && `https://${data.VERCEL_PROJECT_PRODUCTION_URL}`;
  const appUrl = (data.APP_URL || vercelUrl || (isProd ? '' : 'http://localhost:5173')).replace(/\/$/, '');
  return { ...data, isProd, appUrl };
}

export function loadEnv() {
  dotenv.config({ path: path.join(serverDir, '.env'), quiet: true });
  return parseEnv(process.env);
}
