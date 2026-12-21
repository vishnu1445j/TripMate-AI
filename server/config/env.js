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
  // How many proxies of the host are in front of this server. Too low: all visitors share one login limit.
  PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(1),
});

export function parseEnv(source) {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `  - ${issue.path.join('.')} ${issue.message}`);
    throw new Error(`Server settings are not valid. Check server/.env:\n${lines.join('\n')}`);
  }
  return { ...result.data, isProd: result.data.NODE_ENV === 'production' };
}

export function loadEnv() {
  dotenv.config({ path: path.join(serverDir, '.env'), quiet: true });
  return parseEnv(process.env);
}
