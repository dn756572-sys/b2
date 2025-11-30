class NotificationDTO {
  constructor(notification) {
    this.notificationId = notification.notificationId;
    this.userId = notification.userId;
    this.title = notification.title;
    this.message = notification.message;
    this.type = notification.type;
    this.priority = notification.priority;
    this.status = notification.status;
    this.metadata = notification.metadata || {};
    this.relatedEntityType = notification.relatedEntityType;
    this.relatedEntityId = notification.relatedEntityId;
    this.scheduledFor = notification.scheduledFor;
    this.sentAt = notification.sentAt;
    this.readAt = notification.readAt;
    this.createdAt = notification.createdAt;
    this.updatedAt = notification.updatedAt;
  }

  toResponse() {
    return {
      id: this.notificationId,
      userId: this.userId,
      title: this.title,
      message: this.message,
      type: this.type,
      priority: this.priority,
      status: this.status,
      metadata: this.metadata,
      relatedEntity: this.relatedEntityType ? {
        type: this.relatedEntityType,
        id: this.relatedEntityId
      } : null,
      timing: {
        scheduledFor: this.scheduledFor,
        sentAt: this.sentAt,
        readAt: this.readAt,
        createdAt: this.createdAt
      },
      isRead: !!this.readAt,
      isSent: this.status === 'sent'
    };
  }

  static fromEntity(notification) {
    return new NotificationDTO(notification);
  }

  static fromArray(notifications) {
    return notifications.map(notification => new NotificationDTO(notification).toResponse());
  }

  static toSummary(notification) {
    return {
      id: notification.notificationId,
      title: notification.title,
      type: notification.type,
      status: notification.status,
      isRead: !!notification.readAt,
      createdAt: notification.createdAt
    };
  }
}

module.exports = NotificationDTO;