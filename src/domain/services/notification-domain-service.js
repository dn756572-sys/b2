class NotificationDomainService {
  constructor(notificationRepository, templateRepository) {
    this.notificationRepository = notificationRepository;
    this.templateRepository = templateRepository;
  }

  async createNotificationFromTemplate(templateName, userId, variables, options = {}) {
    const template = await this.templateRepository.findActiveByName(templateName);
    if (!template) {
      throw new Error(`Template not found: ${templateName}`);
    }

    const compiled = template.compile(variables);
    
    const notificationData = {
      userId,
      title: compiled.subject || template.name,
      message: compiled.body,
      type: template.type,
      priority: options.priority || 'medium',
      metadata: {
        templateId: template.templateId,
        templateVersion: template.version,
        variables
      },
      relatedEntityType: options.relatedEntityType,
      relatedEntityId: options.relatedEntityId,
      scheduledFor: options.scheduledFor
    };

    return notificationData;
  }

  shouldSendImmediately(notification) {
    if (notification.priority === 'urgent') return true;
    if (notification.type === 'sms') return true; // SMS thường cần gửi ngay
    return false;
  }

  calculateRetryDelay(retryCount) {
    // Exponential backoff: 5s, 15s, 45s, ...
    return Math.min(5 * Math.pow(3, retryCount), 300); // Max 5 minutes
  }

  validateNotificationPreferences(notification, userPreferences) {
    if (!userPreferences) return true; // Nếu không có preferences, gửi tất cả

    switch (notification.type) {
      case 'email':
        return userPreferences.emailNotifications;
      case 'sms':
        return userPreferences.smsNotifications;
      case 'push':
        return userPreferences.pushNotifications;
      case 'in_app':
        return true; // In-app notifications luôn được gửi
      default:
        return false;
    }
  }

  groupNotificationsByType(notifications) {
    return notifications.reduce((groups, notification) => {
      if (!groups[notification.type]) {
        groups[notification.type] = [];
      }
      groups[notification.type].push(notification);
      return groups;
    }, {});
  }

  formatMessageForType(message, type) {
    switch (type) {
      case 'sms':
        // Giới hạn SMS length và format đơn giản
        return message.length > 160 ? message.substring(0, 157) + '...' : message;
      case 'push':
        // Push notifications cần ngắn gọn
        return message.length > 100 ? message.substring(0, 97) + '...' : message;
      default:
        return message;
    }
  }
}

module.exports = NotificationDomainService;