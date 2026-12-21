import { badRequest } from '../lib/errors.js';

/**
 * Checks request parts against Zod schemas and puts the cleaned result on req.valid.
 * Routes must read req.valid only: fields that are not in the schema never get through.
 */
export const validate = (schemas) => (req, res, next) => {
  req.valid = {};
  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part] ?? {});
    if (!result.success) {
      const errors = {};
      for (const issue of result.error.issues) {
        const field = issue.path.join('.') || part;
        errors[field] ??= issue.message;
      }
      return next(badRequest(Object.values(errors)[0], errors));
    }
    req.valid[part] = result.data;
  }
  next();
};
