const winston = require('winston');
const { consume } = require('./message-queue');
const NotificationRepository = require('../persistence/repositories/notification-repository');
const EmailProvider = require('../external/email-provider');
const SMSProvider = require('../external/sms-provider');
const PushProvider = require('../external/push-provider');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/queue-consumer.log' })
  ]
});

class QueueConsumer {
  constructor() {
    this.notificationRepository = new NotificationRepository();
    this.emailProvider = new EmailProvider();
    this.smsProvider = new SMSProvider();
    this.pushProvider = new PushProvider();
    this.consumers = new Map();
  }

  async startAllConsumers() {
    try {
      logger.info('Starting all queue consumers...');

      // Start email consumer
      await this.startEmailConsumer();
      
      // Start SMS consumer
      await this.startSMSConsumer();
      
      // Start push consumer
      await this.startPushConsumer();
      
      // Start immediate notifications consumer
      await this.startImmediateConsumer();
      
      // Start scheduled notifications consumer
      await this.startScheduledConsumer();

      logger.info('✅ All queue consumers started successfully');

    } catch (error) {
      logger.error('Failed to start queue consumers:', error);
      throw error;
    }
  }

  async startEmailConsumer() {
    const consumer = await consume('notifications_email', async (message) => {
      logger.info('Processing email notification', { messageId: message.messageId });

      try {
        const { notification, userContactInfo } = message;
        
        // Send email
        const result = await this.emailProvider.sendEmail({
          to: userContactInfo.email,
          subject: notification.title,
          html: notification.message,
          metadata: {
            notificationId: notification.notificationId,
            userId: notification.userId
          }
        });

        if (result.success) {
          // Update notification status
          await this.notificationRepository.markAsSent(notification.notificationId);
          logger.info('Email notification sent successfully', {
            notificationId: notification.notificationId,
            messageId: result.messageId
          });
        } else {
          // Mark as failed
          await this.notificationRepository.markAsFailed(notification.notificationId);
          logger.error('Email notification failed', {
            notificationId: notification.notificationId,
            error: result.error
          });
        }

      } catch (error) {
        logger.error('Email notification processing failed:', {
          messageId: message.messageId,
          error: error.message
        });
        throw error; // This will nack the message
      }
    });

    this.consumers.set('email', consumer);
  }

  async startSMSConsumer() {
    const consumer = await consume('notifications_sms', async (message) => {
      logger.info('Processing SMS notification', { messageId: message.messageId });

      try {
        const { notification, userContactInfo } = message;
        
        // Send SMS
        const result = await this.smsProvider.sendSMS({
          to: userContactInfo.phone,
          body: notification.message,
          metadata: {
            notificationId: notification.notificationId,
            userId: notification.userId
          }
        });

        if (result.success) {
          await this.notificationRepository.markAsSent(notification.notificationId);
          logger.info('SMS notification sent successfully', {
            notificationId: notification.notificationId,
            messageId: result.messageId
          });
        } else {
          await this.notificationRepository.markAsFailed(notification.notificationId);
          logger.error('SMS notification failed', {
            notificationId: notification.notificationId,
            error: result.error
          });
        }

      } catch (error) {
        logger.error('SMS notification processing failed:', {
          messageId: message.messageId,
          error: error.message
        });
        throw error;
      }
    });

    this.consumers.set('sms', consumer);
  }

  async startPushConsumer() {
    const consumer = await consume('notifications_push', async (message) => {
      logger.info('Processing push notification', { messageId: message.messageId });

      try {
        const { notification, userContactInfo } = message;
        
        // Send push notification
        const result = await this.pushProvider.sendPush({
          deviceToken: userContactInfo.pushToken,
          title: notification.title,
          body: notification.message,
          data: notification.metadata,
          metadata: {
            notificationId: notification.notificationId,
            userId: notification.userId
          }
        });

        if (result.success) {
          await this.notificationRepository.markAsSent(notification.notificationId);
          logger.info('Push notification sent successfully', {
            notificationId: notification.notificationId,
            messageId: result.messageId
          });
        } else {
          await this.notificationRepository.markAsFailed(notification.notificationId);
          logger.error('Push notification failed', {
            notificationId: notification.notificationId,
            error: result.error
          });
        }

      } catch (error) {
        logger.error('Push notification processing failed:', {
          messageId: message.messageId,
          error: error.message
        });
        throw error;
      }
    });

    this.consumers.set('push', consumer);
  }

  async startImmediateConsumer() {
    const consumer = await consume('notifications_immediate', async (message) => {
      logger.info('Processing immediate notification', { messageId: message.messageId });

      try {
        const { notification } = message;
        
        // Process based on notification type
        switch (notification.type) {
          case 'email':
            await this.processImmediateEmail(notification);
            break;
          case 'sms':
            await this.processImmediateSMS(notification);
            break;
          case 'push':
            await this.processImmediatePush(notification);
            break;
          default:
            logger.warn('Unknown notification type for immediate processing:', {
              type: notification.type
            });
        }

      } catch (error) {
        logger.error('Immediate notification processing failed:', {
          messageId: message.messageId,
          error: error.message
        });
        throw error;
      }
    });

    this.consumers.set('immediate', consumer);
  }

  async startScheduledConsumer() {
    const consumer = await consume('notifications_scheduled', async (message) => {
      logger.info('Processing scheduled notification', { messageId: message.messageId });

      try {
        const { notification } = message;
        
        // Check if it's time to send the notification
        const now = new Date();
        const scheduledFor = new Date(notification.scheduledFor);
        
        if (now >= scheduledFor) {
          // Send the notification
          await this.processScheduledNotification(notification);
        } else {
          // Re-queue with new delay
          const delayMs = scheduledFor.getTime() - now.getTime();
          const { scheduleNotification } = require('./message-queue');
          await scheduleNotification(notification, delayMs);
          logger.info('Rescheduled notification', {
            notificationId: notification.notificationId,
            delayMs
          });
        }

      } catch (error) {
        logger.error('Scheduled notification processing failed:', {
          messageId: message.messageId,
          error: error.message
        });
        throw error;
      }
    });

    this.consumers.set('scheduled', consumer);
  }

  async processImmediateEmail(notification) {
    // Implementation for immediate email processing
    // This would typically involve high-priority email sending
    logger.info('Processing immediate email', {
      notificationId: notification.notificationId
    });
  }

  async processImmediateSMS(notification) {
    // Implementation for immediate SMS processing
    logger.info('Processing immediate SMS', {
      notificationId: notification.notificationId
    });
  }

  async processImmediatePush(notification) {
    // Implementation for immediate push processing
    logger.info('Processing immediate push', {
      notificationId: notification.notificationId
    });
  }

  async processScheduledNotification(notification) {
    // Process scheduled notification based on type
    logger.info('Processing scheduled notification', {
      notificationId: notification.notificationId,
      type: notification.type
    });

    // Mark as sent (in reality, you'd actually send it)
    await this.notificationRepository.markAsSent(notification.notificationId);
  }

  async stopAllConsumers() {
    for (const [type, consumer] of this.consumers) {
      try {
        // In a real implementation, you'd cancel the consumer
        logger.info(`Stopped ${type} consumer`);
      } catch (error) {
        logger.error(`Failed to stop ${type} consumer:`, error);
      }
    }
    
    this.consumers.clear();
    logger.info('All queue consumers stopped');
  }

  getConsumerStatus() {
    const status = {};
    
    for (const [type] of this.consumers) {
      status[type] = 'running';
    }
    
    return status;
  }
}

// Singleton instance
const queueConsumer = new QueueConsumer();

module.exports = {
  startAllConsumers: () => queueConsumer.startAllConsumers(),
  stopAllConsumers: () => queueConsumer.stopAllConsumers(),
  getConsumerStatus: () => queueConsumer.getConsumerStatus()
};