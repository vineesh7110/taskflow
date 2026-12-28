import { ApiError } from '../utils/ApiError.js';

/**
 * Checks the given request parts ({ body, query, params }) against Zod schemas.
 * Controllers read the parsed values from `req.valid`, never from raw input.
 */
export const validate = (schemas) => (req, _res, next) => {
  const valid = {};
  const errors = [];

  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part] ?? {});
    if (result.success) {
      valid[part] = result.data;
    } else {
      errors.push(...result.error.issues.map((i) => ({ field: i.path.join('.') || part, message: i.message })));
    }
  }

  if (errors.length > 0) throw new ApiError(400, errors[0].message, errors);
  req.valid = valid;
  next();
};
