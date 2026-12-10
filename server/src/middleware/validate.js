export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const error = new Error('Please check the submitted fields.');
      error.statusCode = 400;
      error.details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(error);
    }

    req.body = result.data;
    return next();
  };
}
