const winston = require('winston');
const { publishError } = require('../../infrastructure/events/event-publisher');

const logger = winston.createLogger({
  level: 'error',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/error-handler.log' })
  ]
});

class AppError extends Error {
  constructor(message, statusCode, errorCode, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
    this.isOperational = true;
    this.timestamp = new Date().toISOString();

    Error.captureStackTrace(this, this.constructor);
  }
}

// Common error types
const ErrorTypes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  CONFLICT_ERROR: 'CONFLICT_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  NOTIFICATION_DELIVERY_ERROR: 'NOTIFICATION_DELIVERY_ERROR',
  TEMPLATE_ERROR: 'TEMPLATE_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR'
};

const errorHandler = (err, req, res, next) => {
  let error = err;

  // Log the error
  logger.error('Error occurred:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    user: req.user?.userId,
    body: req.body,
    query: req.query
  });

  // Publish error event
  publishError(error, {
    url: req.url,
    method: req.method,
    userId: req.user?.userId
  }).catch(e => {
    logger.error('Failed to publish error event:', e);
  });

  // If error is not an AppError, convert it
  if (!error.isOperational) {
    // Handle specific error types
    if (error.name === 'ValidationError') {
      error = new AppError(
        'Validation failed',
        400,
        ErrorTypes.VALIDATION_ERROR,
        error.details
      );
    } else if (error.name === 'JsonWebTokenError') {
      error = new AppError(
        'Invalid token',
        401,
        ErrorTypes.AUTHENTICATION_ERROR
      );
    } else if (error.name === 'TokenExpiredError') {
      error = new AppError(
        'Token expired',
        401,
        ErrorTypes.AUTHENTICATION_ERROR
      );
    } else if (error.code === 'LIMIT_FILE_SIZE') {
      error = new AppError(
        'File too large',
        413,
        ErrorTypes.VALIDATION_ERROR
      );
    } else if (error.code === 'ECONNREFUSED') {
      error = new AppError(
        'Service unavailable',
        503,
        ErrorTypes.EXTERNAL_SERVICE_ERROR
      );
    } else {
      // Generic internal server error
      error = new AppError(
        'Internal server error',
        500,
        ErrorTypes.INTERNAL_SERVER_ERROR
      );
    }
  }

  // Determine if we should include error details
  const includeDetails = process.env.NODE_ENV === 'development' || 
                        error.statusCode < 500;

  const errorResponse = {
    success: false,
    error: {
      message: error.message,
      code: error.errorCode,
      timestamp: error.timestamp
    }
  };

  // Add details in development or for client errors
  if (includeDetails && error.details) {
    errorResponse.error.details = error.details;
  }

  // Add stack trace in development
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.stack = error.stack;
  }

  res.status(error.statusCode || 500).json(errorResponse);
};

// 404 handler for unmatched routes
const notFoundHandler = (req, res, next) => {
  const error = new AppError(
    `Route not found: ${req.method} ${req.url}`,
    404,
    ErrorTypes.NOT_FOUND_ERROR
  );
  next(error);
};

// Async error wrapper
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Create specific error instances
const createError = (message, statusCode, errorCode, details = null) => {
  return new AppError(message, statusCode, errorCode, details);
};

const createValidationError = (details) => {
  return createError('Validation failed', 400, ErrorTypes.VALIDATION_ERROR, details);
};

const createNotFoundError = (resource) => {
  return createError(
    `${resource || 'Resource'} not found`, 
    404, 
    ErrorTypes.NOT_FOUND_ERROR
  );
};

const createConflictError = (message) => {
  return createError(message, 409, ErrorTypes.CONFLICT_ERROR);
};

const createAuthenticationError = (message = 'Authentication required') => {
  return createError(message, 401, ErrorTypes.AUTHENTICATION_ERROR);
};

const createAuthorizationError = (message = 'Insufficient permissions') => {
  return createError(message, 403, ErrorTypes.AUTHORIZATION_ERROR);
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler,
  AppError,
  ErrorTypes,
  createError,
  createValidationError,
  createNotFoundError,
  createConflictError,
  createAuthenticationError,
  createAuthorizationError
};