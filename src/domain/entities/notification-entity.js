const { v4: uuidv4 } = require('uuid');
const { NotificationType, NotificationPriority } = require('../value-objects/notification-type');

class NotificationEntity {
  constructor({
    notificationId = uuidv4(),
    userId,
    title,
    message,
    type = NotificationType.IN_APP,
    priority = NotificationPriority.MEDIUM,
    status = 'pending',
    metadata = {},
    relatedEntityType,
    relatedEntityId,
    scheduledFor = null,
    sentAt = null,
    readAt = null,
    createdAt = new Date(),
    updatedAt = new Date()
  }) {
    this.notificationId = notificationId;
    this.userId = userId;
    this.title = title;
    this.message = message;
    this.type = type;
    this.priority = priority;
    this.status = status;
    this.metadata = metadata;
    this.relatedEntityType = relatedEntityType;
    this.relatedEntityId = relatedEntityId;
    this.scheduledFor = scheduledFor;
    this.sentAt = sentAt;
    this.readAt = readAt;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    
    this.validate();
  }

  validate() {
    if (!this.userId) {
      throw new Error('User ID is required');
    }
    if (!this.title || this.title.trim().length === 0) {
      throw new Error('Title is required');
    }
    if (!this.message || this.message.trim().length === 0) {
      throw new Error('Message is required');
    }
    if (!Object.values(NotificationType).includes(this.type)) {
      throw new Error('Invalid notification type');
    }
    if (!Object.values(NotificationPriority).includes(this.priority)) {
      throw new Error('Invalid notification priority');
    }
  }

  markAsSent() {
    this.status = 'sent';
    this.sentAt = new Date();
    this.updatedAt = new Date();
  }

  markAsFailed() {
    this.status = 'failed';
    this.updatedAt = new Date();
  }

  markAsRead() {
    this.readAt = new Date();
    this.updatedAt = new Date();
  }

  canBeSent() {
    if (this.status !== 'pending') return false;
    if (this.scheduledFor && new Date() < this.scheduledFor) return false;
    return true;
  }

  isHighPriority() {
    return this.priority === NotificationPriority.HIGH || this.priority === NotificationPriority.URGENT;
  }

  toJSON() {
    return {
      notificationId: this.notificationId,
      userId: this.userId,
      title: this.title,
      message: this.message,
      type: this.type,
      priority: this.priority,
      status: this.status,
      metadata: this.metadata,
      relatedEntityType: this.relatedEntityType,
      relatedEntityId: this.relatedEntityId,
      scheduledFor: this.scheduledFor,
      sentAt: this.sentAt,
      readAt: this.readAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = NotificationEntity;