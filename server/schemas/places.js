import { z } from 'zod';

export const placesQuery = z.object({ q: z.string().trim().min(2, 'Type at least 2 letters.').max(80) });
