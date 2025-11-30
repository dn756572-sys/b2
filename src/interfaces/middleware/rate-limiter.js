// Simple rate limiting middleware fallback
const rateLimit = (options = {}) => {
  const windowMs = options.windowMs || 60000; // 1 minute default
  const max = options.max || 100; // 100 requests default
  
  console.log(`Rate limiting configured: ${max} requests per ${windowMs}ms`);
  
  return (req, res, next) => {
    // For development, skip rate limiting
    if (process.env.NODE_ENV === 'development') {
      return next();
    }
    
    // Mock rate limiting check
    // In production, you would implement actual rate limiting logic
    console.log('Rate limit check - would enforce in production');
    next();
  };
};

// Pre-configured rate limiters
const strictLimiter = rateLimit({
  windowMs: 60000,
  max: 10
});

const bulkLimiter = rateLimit({
  windowMs: 60000,
  max: 5
});

const createRateLimiter = (options = {}) => {
  return rateLimit(options);
};

const userRateLimit = (maxRequests = 100) => {
  return rateLimit({
    windowMs: 60000,
    max: maxRequests
  });
};

const ipRateLimit = (maxRequests = 50) => {
  return rateLimit({
    windowMs: 60000,
    max: maxRequests
  });
};

const skipRateLimit = (req) => {
  // Skip rate limiting for health checks and development
  if (req.path === '/health' || req.path === '/healthz' || process.env.NODE_ENV === 'development') {
    return true;
  }
  
  // Skip rate limiting for admin users
  if (req.user && req.user.roles && req.user.roles.includes('admin')) {
    return true;
  }
  
  return false;
};

const endpointRateLimit = (endpointType) => {
  const limits = {
    notification: 100,
    template: 50,
    admin: 1000,
    public: 30
  };

  return createRateLimiter({
    max: limits[endpointType] || 100
  });
};

module.exports = {
  rateLimit,
  strictLimiter,
  bulkLimiter,
  createRateLimiter,
  userRateLimit,
  ipRateLimit,
  skipRateLimit,
  endpointRateLimit
};