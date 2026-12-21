import { z } from 'zod';
import { text } from './common.js';

export const messageBody = z.object({ text: text('Message', 1000) });
