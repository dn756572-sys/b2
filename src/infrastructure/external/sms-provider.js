const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/sms-provider.log' })
  ]
});

class SMSProvider {
  constructor() {
    this.client = null;
    this.useMock = false;
    this.initializeClient();
  }

  initializeClient() {
    // Sử dụng Twilio nếu có config hợp lệ, không thì dùng mock
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;

    // Kiểm tra Twilio config hợp lệ
    if (accountSid && authToken && accountSid.startsWith('AC') && accountSid.length > 10) {
      try {
        this.client = require('twilio')(accountSid, authToken);
        logger.info('✅ Twilio SMS client initialized');
        this.useMock = false;
      } catch (error) {
        logger.error('Twilio initialization failed:', error.message);
        this.useMock = true;
      }
    } else {
      logger.warn('Twilio credentials not found or invalid, using mock SMS provider');
      this.useMock = true;
    }
  }

  async sendSMS(smsData) {
    try {
      if (this.useMock) {
        return await this.sendMockSMS(smsData);
      }

      // Validate phone number
      if (!this.validatePhoneNumber(smsData.to)) {
        throw new Error('Invalid phone number format');
      }

      const formattedTo = this.formatPhoneNumber(smsData.to);
      const fromNumber = smsData.from || process.env.TWILIO_PHONE_NUMBER;

      if (!fromNumber) {
        throw new Error('Twilio phone number not configured');
      }

      const message = await this.client.messages.create({
        body: smsData.body,
        from: fromNumber,
        to: formattedTo
      });

      const result = {
        success: true,
        messageId: message.sid,
        status: message.status,
        to: message.to
      };

      logger.info('SMS sent successfully', {
        messageId: message.sid,
        to: smsData.to,
        status: message.status
      });

      return result;

    } catch (error) {
      logger.error('SMS sending failed:', {
        to: smsData.to,
        error: error.message
      });

      // Fallback to mock if Twilio fails
      if (!this.useMock) {
        logger.info('Falling back to mock SMS provider');
        this.useMock = true;
        return await this.sendMockSMS(smsData);
      }

      return {
        success: false,
        error: error.message,
        code: error.code
      };
    }
  }

  async sendMockSMS(smsData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockResult = {
          success: true,
          messageId: `mock_sms_${Date.now()}`,
          status: 'delivered',
          to: smsData.to,
          mock: true
        };

        logger.info('Mock SMS sent', {
          messageId: mockResult.messageId,
          to: smsData.to,
          body: smsData.body.substring(0, 50) + '...'
        });

        resolve(mockResult);
      }, 100);
    });
  }

  async sendBulkSMS(smsList) {
    const results = {
      successful: [],
      failed: []
    };

    for (const sms of smsList) {
      try {
        const result = await this.sendSMS(sms);
        if (result.success) {
          results.successful.push({
            to: sms.to,
            messageId: result.messageId
          });
        } else {
          results.failed.push({
            to: sms.to,
            error: result.error
          });
        }
      } catch (error) {
        results.failed.push({
          to: sms.to,
          error: error.message
        });
      }
    }

    return results;
  }

  async getStatus(messageId) {
    if (this.useMock || !messageId.startsWith('SM')) {
      return {
        messageId,
        status: 'delivered',
        sentAt: new Date(Date.now() - 30000),
        mock: true
      };
    }

    try {
      const message = await this.client.messages(messageId).fetch();
      return {
        messageId: message.sid,
        status: message.status,
        sentAt: message.dateCreated,
        errorCode: message.errorCode,
        errorMessage: message.errorMessage
      };
    } catch (error) {
      logger.error('Failed to get SMS status:', error);
      throw error;
    }
  }

  validatePhoneNumber(phone) {
    // Basic phone validation
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  }

  formatPhoneNumber(phone) {
    // Ensure phone number starts with +
    if (!phone.startsWith('+')) {
      return '+84' + phone.replace(/^0/, ''); // Format cho Vietnam
    }
    return phone;
  }

  // Kiểm tra trạng thái kết nối Twilio
  isConnected() {
    return !this.useMock && this.client !== null;
  }
}

module.exports = SMSProvider;