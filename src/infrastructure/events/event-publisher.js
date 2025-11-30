const { publish } = require('../queue/message-queue');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/event-publisher.log' })
  ]
});

class EventPublisher {
  constructor() {
    this.serviceName = 'notification-service';
  }

  async publish(eventType, eventData, options = {}) {
    try {
      const event = {
        eventId: require('crypto').randomUUID(),
        eventType,
        eventVersion: '1.0',
        source: this.serviceName,
        timestamp: new Date().toISOString(),
        data: eventData,
        metadata: {
          correlationId: options.correlationId,
          userId: eventData.userId
        }
      };

      const routingKey = this.getRoutingKey(eventType);
      const exchange = options.exchange || 'notifications';

      await publish(exchange, routingKey, event, options);

      logger.debug('Event published successfully', {
        eventType,
        eventId: event.eventId,
        routingKey
      });

      return event.eventId;

    } catch (error) {
      logger.error('Failed to publish event:', {
        eventType,
        error: error.message
      });
      throw error;
    }
  }

  getRoutingKey(eventType) {
    // Convert event type to routing key pattern
    const routingKeyMap = {
      // Notification events
      'notification.created': 'notification.created',
      'notification.sent': 'notification.sent',
      'notification.failed': 'notification.failed',
      'notification.delivery_failed': 'notification.delivery_failed',
      'notification.read': 'notification.read',
      
      // Template events
      'template.created': 'template.created',
      'template.updated': 'template.updated',
      'template.deleted': 'template.deleted',
      
      // User preference events
      'user.preferences.updated': 'user.preferences.updated',
      'user.preferences.update_failed': 'user.preferences.update_failed',
      'user.preferences.bulk_updated': 'user.preferences.bulk_updated',
      
      // System events
      'notification.service.health': 'system.health.notification',
      'notification.service.error': 'system.error.notification'
    };

    return routingKeyMap[eventType] || `event.${eventType.replace(/\./g, '_')}`;
  }

  async publishNotificationCreated(notification) {
    return await this.publish('notification.created', {
      notificationId: notification.notificationId,
      userId: notification.userId,
      type: notification.type,
      priority: notification.priority,
      title: notification.title
    });
  }

  async publishNotificationSent(notification, deliveryInfo) {
    return await this.publish('notification.sent', {
      notificationId: notification.notificationId,
      userId: notification.userId,
      type: notification.type,
      sentAt: deliveryInfo.deliveredAt,
      providerMessageId: deliveryInfo.messageId
    });
  }

  async publishNotificationFailed(notification, error) {
    return await this.publish('notification.failed', {
      notificationId: notification.notificationId,
      userId: notification.userId,
      type: notification.type,
      error: error.message,
      failedAt: new Date().toISOString()
    });
  }

  async publishTemplateCreated(template) {
    return await this.publish('template.created', {
      templateId: template.templateId,
      name: template.name,
      type: template.type,
      version: template.version
    });
  }

  async publishTemplateUpdated(template) {
    return await this.publish('template.updated', {
      templateId: template.templateId,
      name: template.name,
      type: template.type,
      version: template.version,
      updatedAt: template.updatedAt
    });
  }

  async publishHealthStatus(status) {
    return await this.publish('notification.service.health', {
      service: this.serviceName,
      status: status.status,
      timestamp: status.timestamp,
      metrics: status.metrics
    });
  }

  async publishError(error, context = {}) {
    return await this.publish('notification.service.error', {
      service: this.serviceName,
      error: {
        message: error.message,
        stack: error.stack,
        code: error.code
      },
      context,
      timestamp: new Date().toISOString()
    });
  }
}

// Singleton instance
const eventPublisher = new EventPublisher();

module.exports = {
  getInstance: () => eventPublisher,
  publish: (eventType, eventData, options) => 
    eventPublisher.publish(eventType, eventData, options),
  publishNotificationCreated: (notification) => 
    eventPublisher.publishNotificationCreated(notification),
  publishNotificationSent: (notification, deliveryInfo) => 
    eventPublisher.publishNotificationSent(notification, deliveryInfo),
  publishNotificationFailed: (notification, error) => 
    eventPublisher.publishNotificationFailed(notification, error),
  publishTemplateCreated: (template) => 
    eventPublisher.publishTemplateCreated(template),
  publishTemplateUpdated: (template) => 
    eventPublisher.publishTemplateUpdated(template),
  publishHealthStatus: (status) => 
    eventPublisher.publishHealthStatus(status),
  publishError: (error, context) => 
    eventPublisher.publishError(error, context)
};