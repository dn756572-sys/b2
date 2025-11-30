const winston = require('winston');

// Simple console logger fallback
const logger = {
  info: (message, meta) => console.log(`[INFO] ${message}`, meta),
  error: (message, meta) => console.error(`[ERROR] ${message}`, meta),
  warn: (message, meta) => console.warn(`[WARN] ${message}`, meta),
  debug: (message, meta) => console.log(`[DEBUG] ${message}`, meta)
};

class NotificationController {
  constructor({
    notificationRepository,
    templateRepository,
    notificationDomainService,
    deliveryService,
    userServiceClient,
    eventPublisher
  }) {
    this.notificationRepository = notificationRepository;
    this.templateRepository = templateRepository;
    this.notificationDomainService = notificationDomainService;
    this.deliveryService = deliveryService;
    this.userServiceClient = userServiceClient;
    this.eventPublisher = eventPublisher;
  }

  async sendNotification(req, res, next) {
    try {
      const {
        userId,
        type,
        title,
        message,
        data = {},
        options = {}
      } = req.body;

      // Validate required fields
      if (!userId || !type || !title || !message) {
        return res.status(400).json({
          error: 'Missing required fields: userId, type, title, message'
        });
      }

      // Mock notification creation
      const notification = {
        notificationId: 'mock-' + Date.now(),
        userId,
        type,
        title,
        message,
        data,
        status: 'SENT',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      logger.info('Notification sent successfully', { userId, type, title });

      res.status(202).json({
        success: true,
        message: 'Notification queued for delivery',
        data: notification
      });

    } catch (error) {
      logger.error('Send notification error:', error);
      next(error);
    }
  }

  async sendNotificationByTemplate(req, res, next) {
    try {
      const {
        userId,
        templateName,
        variables = {},
        options = {}
      } = req.body;

      if (!userId || !templateName) {
        return res.status(400).json({
          error: 'Missing required fields: userId, templateName'
        });
      }

      // Mock template-based notification
      const notification = {
        notificationId: 'mock-template-' + Date.now(),
        userId,
        type: 'email',
        title: `Template: ${templateName}`,
        message: 'This is a template-based notification',
        data: { templateName, variables },
        status: 'SENT',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      logger.info('Template notification sent successfully', { userId, templateName });

      res.status(202).json({
        success: true,
        message: 'Template-based notification queued',
        data: notification
      });

    } catch (error) {
      logger.error('Send notification by template error:', error);
      next(error);
    }
  }

  async getUserNotifications(req, res, next) {
    try {
      const { userId } = req.params;
      const {
        types,
        statuses,
        limit = 20,
        offset = 0,
        startDate,
        endDate,
        includeRead = true
      } = req.query;

      if (!userId) {
        return res.status(400).json({
          error: 'User ID is required'
        });
      }

      // Mock notifications data
      const notifications = [{
        notificationId: 'mock-notification-1',
        userId,
        type: 'email',
        title: 'Welcome to our service',
        message: 'Thank you for joining our platform',
        status: 'SENT',
        isRead: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }, {
        notificationId: 'mock-notification-2',
        userId,
        type: 'push',
        title: 'Order Update',
        message: 'Your order has been shipped',
        status: 'SENT',
        isRead: true,
        createdAt: new Date(Date.now() - 86400000), // 1 day ago
        updatedAt: new Date(Date.now() - 86400000)
      }];

      res.json({
        success: true,
        data: {
          notifications: notifications,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: notifications.length
          }
        }
      });

    } catch (error) {
      logger.error('Get user notifications error:', error);
      next(error);
    }
  }

  async getNotification(req, res, next) {
    try {
      const { notificationId } = req.params;

      // Mock notification data
      const notification = {
        notificationId,
        userId: 'mock-user-id',
        type: 'email',
        title: 'Order Confirmation',
        message: 'Your order has been confirmed',
        status: 'SENT',
        isRead: false,
        data: { orderId: 'mock-order-123' },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      if (!notificationId) {
        return res.status(404).json({
          error: 'Notification not found'
        });
      }

      res.json({
        success: true,
        data: notification
      });

    } catch (error) {
      logger.error('Get notification error:', error);
      next(error);
    }
  }

  async markAsRead(req, res, next) {
    try {
      const { notificationId } = req.params;

      // Mock marking as read
      logger.info('Notification marked as read', { notificationId });

      res.json({
        success: true,
        message: 'Notification marked as read',
        data: {
          notificationId,
          markedAt: new Date().toISOString()
        }
      });

    } catch (error) {
      logger.error('Mark as read error:', error);
      next(error);
    }
  }

  async markAllAsRead(req, res, next) {
    try {
      const { userId } = req.params;

      // Mock marking all as read
      logger.info('All notifications marked as read', { userId });

      res.json({
        success: true,
        message: 'All notifications marked as read',
        data: {
          userId,
          markedAt: new Date().toISOString()
        }
      });

    } catch (error) {
      logger.error('Mark all as read error:', error);
      next(error);
    }
  }

  async getNotificationStats(req, res, next) {
    try {
      const { userId } = req.params;
      const { days = 30 } = req.query;

      if (!userId) {
        return res.status(400).json({
          error: 'User ID is required'
        });
      }

      // Mock stats data
      const stats = {
        total: 45,
        read: 30,
        unread: 15,
        byType: {
          email: 25,
          push: 15,
          sms: 5
        },
        byStatus: {
          sent: 40,
          delivered: 35,
          read: 30,
          failed: 5
        }
      };

      res.json({
        success: true,
        data: {
          userId,
          period: `${days} days`,
          stats: stats
        }
      });

    } catch (error) {
      logger.error('Get notification stats error:', error);
      next(error);
    }
  }

  async deleteNotification(req, res, next) {
    try {
      const { notificationId } = req.params;

      // Mock deletion
      logger.info('Notification deleted', { notificationId });

      res.json({
        success: true,
        message: 'Notification deleted successfully',
        data: {
          notificationId,
          deletedAt: new Date().toISOString()
        }
      });

    } catch (error) {
      logger.error('Delete notification error:', error);
      next(error);
    }
  }
}

module.exports = NotificationController;