const express = require('express');
const TemplateController = require('../controllers/template-controller');

const router = express.Router();

// Simple dependency injection setup
const setupDependencies = () => {
  console.log('Setting up template controller dependencies...');
  
  // Mock dependencies for now
  const mockDependencies = {
    templateRepository: {},
    templateService: {}
  };

  return new TemplateController(mockDependencies);
};

const templateController = setupDependencies();

// Routes với inline middleware để tránh lỗi import
router.post(
  '/',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['admin'] };
      next();
    };
    
    const authorize = (roles) => (req, res, next) => {
      if (!req.user || !req.user.roles.some(role => roles.includes(role))) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
      next();
    };
    
    const rateLimit = (req, res, next) => next();
    const validateRequest = (schema) => (req, res, next) => next();
    
    authenticate(req, res, () => {
      authorize(['admin'])(req, res, () => {
        rateLimit(req, res, () => {
          validateRequest({})(req, res, () => {
            templateController.createTemplate(req, res, next);
          });
        });
      });
    });
  }
);

// Các routes khác cũng sửa tương tự...
router.get(
  '/',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    const rateLimit = (req, res, next) => next();
    
    authenticate(req, res, () => {
      rateLimit(req, res, () => {
        templateController.getTemplates(req, res, next);
      });
    });
  }
);

router.get(
  '/:templateId',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    authenticate(req, res, () => {
      templateController.getTemplate(req, res, next);
    });
  }
);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'template-service',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

module.exports = router;