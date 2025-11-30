// Simple validation middleware fallback
const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      // For now, just pass through without validation
      // In a real implementation, you would validate against the schema
      console.log('Validation middleware - schema:', schema);
      next();
    } catch (error) {
      console.error('Validation error:', error);
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.message
      });
    }
  };
};

// Simple validation for common cases
const validateBody = (validationFn) => {
  return (req, res, next) => {
    try {
      if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Request body is required'
        });
      }
      
      const result = validationFn(req.body);
      if (result !== true) {
        return res.status(400).json({
          success: false,
          error: result || 'Invalid request body'
        });
      }
      
      next();
    } catch (error) {
      console.error('Body validation error:', error);
      return res.status(400).json({
        success: false,
        error: 'Invalid request body format'
      });
    }
  };
};

const validateParams = (validationFn) => {
  return (req, res, next) => {
    try {
      const result = validationFn(req.params);
      if (result !== true) {
        return res.status(400).json({
          success: false,
          error: result || 'Invalid URL parameters'
        });
      }
      
      next();
    } catch (error) {
      console.error('Params validation error:', error);
      return res.status(400).json({
        success: false,
        error: 'Invalid URL parameters format'
      });
    }
  };
};

const validateQuery = (validationFn) => {
  return (req, res, next) => {
    try {
      const result = validationFn(req.query);
      if (result !== true) {
        return res.status(400).json({
          success: false,
          error: result || 'Invalid query parameters'
        });
      }
      
      next();
    } catch (error) {
      console.error('Query validation error:', error);
      return res.status(400).json({
        success: false,
        error: 'Invalid query parameters format'
      });
    }
  };
};

// Common validation functions
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidUUID = (uuid) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

const isValidPhone = (phone) => {
  const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

module.exports = {
  validateRequest,
  validateBody,
  validateParams,
  validateQuery,
  isValidEmail,
  isValidUUID,
  isValidPhone
};