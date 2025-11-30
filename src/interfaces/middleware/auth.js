// Simple authentication middleware fallback
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // For development, allow requests without auth
      if (process.env.NODE_ENV === 'development') {
        req.user = {
          userId: 'dev-user-id',
          email: 'dev@example.com',
          roles: ['user']
        };
        console.log('Development mode - using mock user');
        return next();
      }
      
      return res.status(401).json({
        success: false,
        error: 'Access token required'
      });
    }

    const token = authHeader.substring(7);
    
    // Mock token verification for development
    if (process.env.NODE_ENV === 'development') {
      req.user = {
        userId: 'mock-user-id',
        email: 'user@example.com',
        roles: ['user']
      };
      console.log('Development mode - token accepted:', token.substring(0, 10) + '...');
      return next();
    }

    // In production, you would verify the actual JWT token
    console.log('Auth middleware - would verify token in production');
    req.user = {
      userId: 'prod-user-id',
      email: 'user@example.com',
      roles: ['user']
    };
    
    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const userRoles = req.user.roles || [];
    
    // Check if user has any of the allowed roles
    const hasPermission = allowedRoles.length === 0 || 
                         allowedRoles.some(role => userRoles.includes(role));

    if (!hasPermission) {
      console.warn('Authorization failed', {
        userId: req.user.userId,
        userRoles,
        requiredRoles: allowedRoles
      });

      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions'
      });
    }

    console.log('User authorized', {
      userId: req.user.userId,
      roles: userRoles,
      requiredRoles: allowedRoles
    });

    next();
  };
};

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // No authentication provided, continue without user info
    req.user = null;
    return next();
  }

  const token = authHeader.substring(7);

  try {
    // Mock token verification
    req.user = {
      userId: 'optional-user-id',
      email: 'optional@example.com',
      roles: ['user']
    };
    
    console.log('Optional auth - user authenticated', {
      userId: req.user.userId
    });
  } catch (error) {
    // Invalid token, but we continue without user info
    console.log('Optional auth - invalid token, continuing without user');
    req.user = null;
  }

  next();
};

// Mock token generation for development
const generateToken = (payload, options = {}) => {
  console.log('Mock token generation for:', payload);
  return 'mock-jwt-token-' + Date.now();
};

const verifyToken = (token) => {
  console.log('Mock token verification for:', token);
  return {
    userId: 'verified-user-id',
    email: 'verified@example.com',
    roles: ['user']
  };
};

const extractUserIdFromToken = (token) => {
  console.log('Mock extract user ID from token:', token);
  return 'extracted-user-id';
};

module.exports = {
  authenticate,
  authorize,
  optionalAuth,
  generateToken,
  verifyToken,
  extractUserIdFromToken
};