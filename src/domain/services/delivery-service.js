class DeliveryService {
  constructor(emailProvider, smsProvider, pushProvider) {
    this.emailProvider = emailProvider;
    this.smsProvider = smsProvider;
    this.pushProvider = pushProvider;
  }

  async deliverNotification(notification, userContactInfo) {
    try {
      let result;

      switch (notification.type) {
        case 'email':
          result = await this.deliverEmail(notification, userContactInfo);
          break;
        case 'sms':
          result = await this.deliverSMS(notification, userContactInfo);
          break;
        case 'push':
          result = await this.deliverPush(notification, userContactInfo);
          break;
        case 'in_app':
          result = await this.deliverInApp(notification, userContactInfo);
          break;
        default:
          throw new Error(`Unsupported notification type: ${notification.type}`);
      }

      return {
        success: true,
        result,
        deliveredAt: new Date()
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        attemptedAt: new Date()
      };
    }
  }

  async deliverEmail(notification, userContactInfo) {
    const emailData = {
      to: userContactInfo.email,
      subject: notification.title,
      html: this.formatEmailBody(notification.message),
      metadata: {
        notificationId: notification.notificationId,
        userId: notification.userId
      }
    };

    return await this.emailProvider.sendEmail(emailData);
  }

  async deliverSMS(notification, userContactInfo) {
    const smsData = {
      to: userContactInfo.phone,
      body: this.formatSMSBody(notification.message),
      metadata: {
        notificationId: notification.notificationId,
        userId: notification.userId
      }
    };

    return await this.smsProvider.sendSMS(smsData);
  }

  async deliverPush(notification, userContactInfo) {
    const pushData = {
      to: userContactInfo.pushToken,
      title: notification.title,
      body: this.formatPushBody(notification.message),
      data: notification.metadata,
      metadata: {
        notificationId: notification.notificationId,
        userId: notification.userId
      }
    };

    return await this.pushProvider.sendPush(pushData);
  }

  async deliverInApp(notification, userContactInfo) {
    // In-app notifications được lưu trong database và hiển thị qua WebSocket
    // Service này chỉ đánh dấu là đã gửi thành công
    return {
      internalId: notification.notificationId,
      status: 'delivered'
    };
  }

  formatEmailBody(message) {
    // Wrap message in a basic HTML template
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f8f9fa; padding: 20px; text-align: center; }
          .content { padding: 20px; background: white; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Food Ordering System</h2>
          </div>
          <div class="content">
            ${message.replace(/\n/g, '<br>')}
          </div>
          <div class="footer">
            <p>© 2024 Food Ordering System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  formatSMSBody(message) {
    // SMS cần ngắn gọn và không có HTML
    return message.replace(/<[^>]*>/g, '').substring(0, 160);
  }

  formatPushBody(message) {
    // Push notifications cần rất ngắn
    return message.replace(/<[^>]*>/g, '').substring(0, 100);
  }

  async getDeliveryStatus(provider, messageId) {
    switch (provider) {
      case 'email':
        return await this.emailProvider.getStatus(messageId);
      case 'sms':
        return await this.smsProvider.getStatus(messageId);
      case 'push':
        return await this.pushProvider.getStatus(messageId);
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }
}

module.exports = DeliveryService;