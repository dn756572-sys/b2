const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/push-provider.log' })
  ]
});

class PushProvider {
  constructor() {
    this.admin = null;
    this.useMock = true; // Mặc định dùng mock
    this.initializeFirebase();
  }

  initializeFirebase() {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;

    if (serviceAccount && serviceAccount !== '{"type": "service_account","project_id":"your-project","private_key":"...","client_email":"..."}') {
      try {
        // Chỉ import firebase-admin khi thực sự cần
        const admin = require('firebase-admin');
        const serviceAccountJSON = JSON.parse(serviceAccount);
        this.admin = admin.initializeApp({
          credential: admin.credential.cert(serviceAccountJSON)
        });
        this.useMock = false;
        logger.info('✅ Firebase Admin initialized');
      } catch (error) {
        logger.error('Firebase initialization failed:', error);
        this.useMock = true;
      }
    } else {
      logger.warn('Firebase service account not found or using default, using mock push provider');
      this.useMock = true;
    }
  }

  async sendPush(pushData) {
    try {
      if (this.useMock) {
        return await this.sendMockPush(pushData);
      }

      const message = {
        token: pushData.deviceToken,
        notification: {
          title: pushData.title,
          body: pushData.body
        },
        data: pushData.data || {},
        android: {
          priority: 'high'
        },
        apns: {
          payload: {
            aps: {
              contentAvailable: true,
              badge: 1
            }
          }
        }
      };

      const response = await this.admin.messaging().send(message);

      const result = {
        success: true,
        messageId: response,
        deviceToken: pushData.deviceToken
      };

      logger.info('Push notification sent successfully', {
        messageId: response,
        deviceToken: pushData.deviceToken?.substring(0, 10) + '...',
        title: pushData.title
      });

      return result;

    } catch (error) {
      logger.error('Push notification failed:', {
        deviceToken: pushData.deviceToken?.substring(0, 10) + '...',
        error: error.message
      });

      // Xử lý lỗi phổ biến
      let errorCode = 'UNKNOWN_ERROR';
      if (error.code === 'messaging/registration-token-not-registered') {
        errorCode = 'TOKEN_INVALID';
      } else if (error.code === 'messaging/invalid-argument') {
        errorCode = 'INVALID_TOKEN';
      }

      return {
        success: false,
        error: error.message,
        code: errorCode
      };
    }
  }

  async sendMockPush(pushData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockResult = {
          success: true,
          messageId: `push_mock_${Date.now()}`,
          deviceToken: pushData.deviceToken,
          mock: true
        };

        logger.info('Mock push sent', {
          messageId: mockResult.messageId,
          deviceToken: pushData.deviceToken?.substring(0, 10) + '...',
          title: pushData.title
        });

        resolve(mockResult);
      }, 50);
    });
  }

  async sendToMultiple(tokens, pushData) {
    if (!this.admin && !this.useMock) {
      throw new Error('Firebase not initialized');
    }

    const results = {
      successful: [],
      failed: []
    };

    for (const token of tokens) {
      try {
        const result = await this.sendPush({
          ...pushData,
          deviceToken: token
        });

        if (result.success) {
          results.successful.push({
            deviceToken: token,
            messageId: result.messageId
          });
        } else {
          results.failed.push({
            deviceToken: token,
            error: result.error
          });
        }
      } catch (error) {
        results.failed.push({
          deviceToken: token,
          error: error.message
        });
      }
    }

    return results;
  }

  async getStatus(messageId) {
    return {
      messageId,
      status: 'sent',
      sentAt: new Date(),
      mock: this.useMock
    };
  }

  validateToken(token) {
    return token && token.length > 10;
  }

  async subscribeToTopic(token, topic) {
    if (!this.admin || this.useMock) {
      logger.warn('Firebase not initialized, skipping topic subscription');
      return { success: true, topic, mock: true };
    }

    try {
      await this.admin.messaging().subscribeToTopic(token, topic);
      return { success: true, topic };
    } catch (error) {
      logger.error('Topic subscription failed:', error);
      return { success: false, error: error.message };
    }
  }

  async unsubscribeFromTopic(token, topic) {
    if (!this.admin || this.useMock) {
      logger.warn('Firebase not initialized, skipping topic unsubscription');
      return { success: true, topic, mock: true };
    }

    try {
      await this.admin.messaging().unsubscribeFromTopic(token, topic);
      return { success: true, topic };
    } catch (error) {
      logger.error('Topic unsubscription failed:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = PushProvider;