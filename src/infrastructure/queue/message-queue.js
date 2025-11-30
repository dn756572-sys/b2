const amqp = require('amqplib');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/message-queue.log' })
  ]
});

class MessageQueue {
  constructor() {
    this.connection = null;
    this.channel = null;
    this.queues = new Map();
    this.exchanges = new Map();
  }

  async initialize() {
    try {
      const rabbitmqUrl = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
      
      this.connection = await amqp.connect(rabbitmqUrl);
      this.channel = await this.connection.createChannel();
      
      // Assert exchanges
      await this.channel.assertExchange('notifications', 'topic', { durable: true });
      await this.channel.assertExchange('notifications_dlx', 'fanout', { durable: true });
      
      // Assert dead letter queue
      await this.channel.assertQueue('notifications_dead_letter', { durable: true });
      await this.channel.bindQueue('notifications_dead_letter', 'notifications_dlx');
      
      // Assert main queues with DLX
      const queueConfig = {
        durable: true,
        arguments: {
          'x-dead-letter-exchange': 'notifications_dlx'
        }
      };
      
      await this.channel.assertQueue('notifications_email', queueConfig);
      await this.channel.assertQueue('notifications_sms', queueConfig);
      await this.channel.assertQueue('notifications_push', queueConfig);
      await this.channel.assertQueue('notifications_immediate', queueConfig);
      await this.channel.assertQueue('notifications_scheduled', queueConfig);
      
      // Bind queues to exchanges
      await this.channel.bindQueue('notifications_email', 'notifications', 'notification.email.*');
      await this.channel.bindQueue('notifications_sms', 'notifications', 'notification.sms.*');
      await this.channel.bindQueue('notifications_push', 'notifications', 'notification.push.*');
      await this.channel.bindQueue('notifications_immediate', 'notifications', 'notification.immediate');
      await this.channel.bindQueue('notifications_scheduled', 'notifications', 'notification.scheduled');
      
      logger.info('✅ Message queue initialized successfully');
      
      // Handle connection errors
      this.connection.on('error', (err) => {
        logger.error('RabbitMQ connection error:', err);
      });
      
      this.connection.on('close', () => {
        logger.warn('RabbitMQ connection closed');
      });
      
    } catch (error) {
      logger.error('Failed to initialize message queue:', error);
      throw error;
    }
  }

  async publish(exchange, routingKey, message, options = {}) {
    if (!this.channel) {
      throw new Error('Message queue not initialized');
    }

    try {
      const messageBuffer = Buffer.from(JSON.stringify({
        ...message,
        timestamp: new Date().toISOString(),
        messageId: require('crypto').randomUUID()
      }));

      const published = this.channel.publish(exchange, routingKey, messageBuffer, {
        persistent: true,
        ...options
      });

      if (published) {
        logger.debug('Message published', { exchange, routingKey, messageId: message.messageId });
      } else {
        logger.warn('Message not published (channel backpressure)', { exchange, routingKey });
      }

      return published;
    } catch (error) {
      logger.error('Failed to publish message:', error);
      throw error;
    }
  }

  async consume(queue, onMessage, options = {}) {
    if (!this.channel) {
      throw new Error('Message queue not initialized');
    }

    try {
      const consumer = await this.channel.consume(queue, async (msg) => {
        if (msg === null) {
          return; // Consumer cancelled
        }

        try {
          const message = JSON.parse(msg.content.toString());
          logger.debug('Message received', { queue, messageId: message.messageId });

          // Process message
          await onMessage(message, msg);

          // Acknowledge message
          this.channel.ack(msg);
        } catch (error) {
          logger.error('Message processing failed:', {
            queue,
            error: error.message,
            message: msg.content.toString().substring(0, 200)
          });

          // Reject message and don't requeue (send to DLX)
          this.channel.nack(msg, false, false);
        }
      }, {
        noAck: false,
        ...options
      });

      logger.info(`Started consuming queue: ${queue}`, { consumerTag: consumer.consumerTag });
      return consumer;
    } catch (error) {
      logger.error('Failed to start consumer:', error);
      throw error;
    }
  }

  async sendToQueue(queue, message, options = {}) {
    if (!this.channel) {
      throw new Error('Message queue not initialized');
    }

    try {
      const messageBuffer = Buffer.from(JSON.stringify({
        ...message,
        timestamp: new Date().toISOString(),
        messageId: require('crypto').randomUUID()
      }));

      const sent = this.channel.sendToQueue(queue, messageBuffer, {
        persistent: true,
        ...options
      });

      if (sent) {
        logger.debug('Message sent to queue', { queue, messageId: message.messageId });
      }

      return sent;
    } catch (error) {
      logger.error('Failed to send message to queue:', error);
      throw error;
    }
  }

  async getQueueStatus(queue) {
    if (!this.channel) {
      throw new Error('Message queue not initialized');
    }

    try {
      const status = await this.channel.checkQueue(queue);
      return status;
    } catch (error) {
      logger.error('Failed to get queue status:', error);
      return null;
    }
  }

  async purgeQueue(queue) {
    if (!this.channel) {
      throw new Error('Message queue not initialized');
    }

    try {
      await this.channel.purgeQueue(queue);
      logger.info(`Purged queue: ${queue}`);
    } catch (error) {
      logger.error('Failed to purge queue:', error);
      throw error;
    }
  }

  async close() {
    if (this.channel) {
      await this.channel.close();
    }
    if (this.connection) {
      await this.connection.close();
    }
    logger.info('Message queue connection closed');
  }

  // Helper methods for common notification patterns
  async publishNotificationEvent(type, notification, routingKeySuffix = '') {
    const routingKey = `notification.${type}.${routingKeySuffix}`.replace(/\.$/, '');
    
    return await this.publish('notifications', routingKey, {
      type,
      notification,
      service: 'notification-service'
    });
  }

  async scheduleNotification(notification, delayMs) {
    const message = {
      type: 'scheduled_notification',
      notification,
      scheduledFor: new Date(Date.now() + delayMs)
    };

    return await this.sendToQueue('notifications_scheduled', message, {
      expiration: delayMs
    });
  }
}

// Singleton instance
const messageQueue = new MessageQueue();

module.exports = {
  initialize: () => messageQueue.initialize(),
  publish: (exchange, routingKey, message, options) => 
    messageQueue.publish(exchange, routingKey, message, options),
  consume: (queue, onMessage, options) => 
    messageQueue.consume(queue, onMessage, options),
  sendToQueue: (queue, message, options) => 
    messageQueue.sendToQueue(queue, message, options),
  getQueueStatus: (queue) => messageQueue.getQueueStatus(queue),
  purgeQueue: (queue) => messageQueue.purgeQueue(queue),
  close: () => messageQueue.close(),
  publishNotificationEvent: (type, notification, routingKeySuffix) =>
    messageQueue.publishNotificationEvent(type, notification, routingKeySuffix),
  scheduleNotification: (notification, delayMs) =>
    messageQueue.scheduleNotification(notification, delayMs)
};