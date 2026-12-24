// middleware/errorMiddleware.js
// Centralized error handling. Every error in the app ends up here.

// Runs when no route matches the request (unknown routes).
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

// Express knows this is an error handler because it has 4 parameters.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let isHandled = Boolean(err.statusCode);

  // Mongoose validation error (e.g. missing title, wrong status)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
    isHandled = true;
  }

  // Mongoose cast error (e.g. invalid ObjectId or invalid date)
  else if (err.name === 'CastError') {
    statusCode = 400;
    message =
      err.path === '_id' ? 'Invalid task ID' : `Invalid value for field "${err.path}"`;
    isHandled = true;
  }

  // Invalid JSON sent in the request body
  else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
    isHandled = true;
  }

  // Request body exceeds Express size limit
  else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
    isHandled = true;
  }

  // MongoDB connection problems
  else if (
    err.name === 'MongoNetworkError' ||
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoServerSelectionError'
  ) {
    statusCode = 500;
    message = 'Database connection error. Please try again later.';
    isHandled = true;
    console.error(err);
  }

  // Never leak internal details for unexpected server errors
  if (statusCode === 500 && !isHandled) {
    console.error(err);
    message = 'Internal server error';
  }

  const response = { success: false, message };

  // Show the stack trace only while developing
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = { notFound, errorHandler };
