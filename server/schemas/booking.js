import { z } from 'zod';

export const flightsQuery = z.object({ way: z.enum(['going', 'back']) });
/** Google's own code for one flight or hotel, given by the search before. */
export const offersQuery = z.object({ token: z.string().min(1).max(4000) });
