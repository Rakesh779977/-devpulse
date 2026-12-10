export function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Something went wrong.';
  let details = error.details;

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body contains invalid JSON.';
  }
  if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large.';
  }

  if (error.name === 'CastError') {
    statusCode = 400;
    message = 'The supplied resource ID is invalid.';
  }

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Database validation failed.';
    details = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with these details already exists.';
  }

  if (statusCode >= 500) {
    console.error(error);
    message = process.env.NODE_ENV === 'production' ? 'Internal server error.' : message;
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(details ? { details } : {}),
    },
  });
}
