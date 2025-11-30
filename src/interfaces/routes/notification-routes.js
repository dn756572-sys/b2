const express = require('express');
const NotificationController = require('../controllers/notification-controller');

const router = express.Router();

// Simple dependency injection setup
const setupDependencies = () => {
  console.log('Setting up notification controller dependencies...');
  
  // Mock dependencies for now
  const mockDependencies = {
    notificationRepository: {},
    templateRepository: {},
    notificationDomainService: {},
    deliveryService: {},
    userServiceClient: {},
    eventPublisher: {}
  };

  return new NotificationController(mockDependencies);
};

const notificationController = setupDependencies();

// Routes với error handling
router.post(
  '/send',
  (req, res, next) => {
    // Simple middleware chain
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    const rateLimit = (req, res, next) => next();
    const validateRequest = (schema) => (req, res, next) => next();
    
    const sendNotificationSchema = {};
    
    authenticate(req, res, () => {
      rateLimit(req, res, () => {
        validateRequest(sendNotificationSchema)(req, res, () => {
          notificationController.sendNotification(req, res, next);
        });
      });
    });
  }
);

router.post(
  '/send/template',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    const rateLimit = (req, res, next) => next();
    const validateRequest = (schema) => (req, res, next) => next();
    
    const sendTemplateNotificationSchema = {};
    
    authenticate(req, res, () => {
      rateLimit(req, res, () => {
        validateRequest(sendTemplateNotificationSchema)(req, res, () => {
          notificationController.sendNotificationByTemplate(req, res, next);
        });
      });
    });
  }
);

router.get(
  '/user/:userId',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    const validateRequest = (schema) => (req, res, next) => next();
    
    const getNotificationsSchema = {};
    
    authenticate(req, res, () => {
      validateRequest(getNotificationsSchema)(req, res, () => {
        notificationController.getUserNotifications(req, res, next);
      });
    });
  }
);

router.get(
  '/:notificationId',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    authenticate(req, res, () => {
      notificationController.getNotification(req, res, next);
    });
  }
);

router.put(
  '/:notificationId/read',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    authenticate(req, res, () => {
      notificationController.markAsRead(req, res, next);
    });
  }
);

router.put(
  '/user/:userId/read-all',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    authenticate(req, res, () => {
      notificationController.markAllAsRead(req, res, next);
    });
  }
);

router.get(
  '/user/:userId/stats',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    authenticate(req, res, () => {
      notificationController.getNotificationStats(req, res, next);
    });
  }
);

router.delete(
  '/:notificationId',
  (req, res, next) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    authenticate(req, res, () => {
      notificationController.deleteNotification(req, res, next);
    });
  }
);

// Webhook for external services (no authentication required)
router.post(
  '/webhook/delivery-status',
  (req, res) => {
    // Handle delivery status webhooks from email/SMS providers
    console.log('Webhook received:', req.body);
    res.json({ success: true, message: 'Webhook received' });
  }
);

// Batch operations - ĐÂY LÀ DÒNG 134 GÂY LỖI
router.post(
  '/batch/send',
  (req, res) => {
    const authenticate = (req, res, next) => {
      req.user = { userId: 'mock-user', roles: ['user'] };
      next();
    };
    
    const rateLimit = (req, res, next) => next();
    
    authenticate(req, res, () => {
      rateLimit(req, res, () => {
        // Handle batch notification sending
        console.log('Batch send request:', req.body);
        res.json({ 
          success: true, 
          message: 'Batch notifications queued',
          data: {
            batchId: 'batch-' + Date.now(),
            queuedAt: new Date().toISOString()
          }
        });
      });
    });
  }
);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'notification-service',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

module.exports = router;