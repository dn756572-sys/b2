const winston = require('winston');
const { v4: uuidv4 } = require('uuid');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/requests.log' })
  ]
});

const requestLogger = (req, res, next) => {
  const requestId = uuidv4();
  const startTime = Date.now();

  // Add request ID to request object
  req.requestId = requestId;

  // Add request ID to response headers
  res.setHeader('X-Request-ID', requestId);

  // Log request start
  logger.info('Request started', {
    requestId,
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.userId,
    timestamp: new Date().toISOString()
  });

  // Capture response details when finished
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    
    const logData = {
      requestId,
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userId: req.user?.userId,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    };

    // Log based on status code
    if (res.statusCode >= 400) {
      logger.warn('Request completed with error', logData);
    } else {
      logger.info('Request completed successfully', logData);
    }
  });

  // Capture response errors
  res.on('error', (error) => {
    const duration = Date.now() - startTime;
    
    logger.error('Request failed', {
      requestId,
      method: req.method,
      url: req.url,
      error: error.message,
      duration: `${duration}ms`,
      ip: req.ip,
      userId: req.user?.userId,
      timestamp: new Date().toISOString()
    });
  });

  next();
};

// Correlation ID middleware
const correlationId = (req, res, next) => {
  const correlationId = req.headers['x-correlation-id'] || uuidv4();
  
  // Add to request and response
  req.correlationId = correlationId;
  res.setHeader('X-Correlation-ID', correlationId);
  
  next();
};

// Add correlation ID to logger
const createLoggerWithCorrelation = (correlationId) => {
  return winston.createLogger({
    level: 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
    defaultMeta: { correlationId },
    transports: [
      new winston.transports.Console(),
      new winston.transports.File({ filename: 'logs/application.log' })
    ]
  });
};

module.exports = {
  requestLogger,
  correlationId,
  createLoggerWithCorrelation
};