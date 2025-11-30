class SendNotificationUseCase {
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
    this.domainService = notificationDomainService;
    this.deliveryService = deliveryService;
    this.userServiceClient = userServiceClient;
    this.eventPublisher = eventPublisher;
  }

  async execute(command) {
    try {
      const { userId, type, title, message, data, options = {} } = command;

      // 1. Lấy thông tin user preferences
      const userPreferences = await this.getUserPreferences(userId);
      
      // 2. Tạo notification entity
      const notification = new (require('../../domain/entities/notification-entity'))({
        userId,
        title,
        message,
        type,
        priority: options.priority || 'medium',
        metadata: data,
        relatedEntityType: options.relatedEntityType,
        relatedEntityId: options.relatedEntityId,
        scheduledFor: options.scheduledFor
      });

      // 3. Kiểm tra user preferences
      const shouldSend = this.domainService.validateNotificationPreferences(notification, userPreferences);
      if (!shouldSend) {
        console.log(`Notification skipped due to user preferences: ${userId}, type: ${type}`);
        return { success: true, skipped: true, reason: 'user_preferences' };
      }

      // 4. Lưu notification
      const savedNotification = await this.notificationRepository.save(notification);

      // 5. Gửi notification ngay lập tức nếu cần
      if (this.domainService.shouldSendImmediately(notification)) {
        await this.sendImmediately(savedNotification, userPreferences);
      }

      // 6. Publish event
      await this.eventPublisher.publish('notification.created', {
        notificationId: savedNotification.notificationId,
        userId,
        type,
        priority: notification.priority
      });

      return {
        success: true,
        notificationId: savedNotification.notificationId,
        scheduled: !this.domainService.shouldSendImmediately(notification)
      };

    } catch (error) {
      console.error('SendNotificationUseCase error:', error);
      await this.eventPublisher.publish('notification.failed', {
        userId: command.userId,
        type: command.type,
        error: error.message
      });
      throw error;
    }
  }

  async getUserPreferences(userId) {
    try {
      return await this.userServiceClient.getNotificationPreferences(userId);
    } catch (error) {
      console.warn(`Failed to get user preferences for ${userId}:`, error.message);
      return null; // Return null nếu không lấy được preferences
    }
  }

  async sendImmediately(notification, userPreferences) {
    try {
      const userContactInfo = await this.userServiceClient.getUserContactInfo(notification.userId);
      
      const result = await this.deliveryService.deliverNotification(notification, userContactInfo);
      
      if (result.success) {
        notification.markAsSent();
        await this.notificationRepository.save(notification);
        
        await this.eventPublisher.publish('notification.sent', {
          notificationId: notification.notificationId,
          type: notification.type,
          deliveredAt: result.deliveredAt
        });
      } else {
        notification.markAsFailed();
        await this.notificationRepository.save(notification);
        
        await this.eventPublisher.publish('notification.delivery_failed', {
          notificationId: notification.notificationId,
          type: notification.type,
          error: result.error
        });
      }

      return result;
    } catch (error) {
      console.error('Immediate delivery failed:', error);
      notification.markAsFailed();
      await this.notificationRepository.save(notification);
      throw error;
    }
  }
}

module.exports = SendNotificationUseCase;