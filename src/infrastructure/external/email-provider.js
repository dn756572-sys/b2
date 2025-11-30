const nodemailer = require('nodemailer');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/email-provider.log' })
  ]
});

class EmailProvider {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  initializeTransporter() {
    const config = {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    };

    // Nếu không có SMTP config, sử dụng ethereal.email cho development
    if (!config.auth.user || !config.auth.pass) {
      logger.warn('SMTP credentials not found, using ethereal.email for development');
      this.useEthereal = true;
      return;
    }

    this.transporter = nodemailer.createTransport(config);
    
    // Verify connection
    this.transporter.verify((error) => {
      if (error) {
        logger.error('SMTP connection failed:', error);
      } else {
        logger.info('✅ SMTP transporter ready');
      }
    });
  }

  async sendEmail(emailData) {
    try {
      let transporter = this.transporter;

      // Nếu không có transporter, tạo test account
      if (!transporter || this.useEthereal) {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass
          }
        });
      }

      const mailOptions = {
        from: emailData.from || process.env.EMAIL_FROM || 'noreply@foodordering.com',
        to: emailData.to,
        subject: emailData.subject,
        text: emailData.text || this.stripHTML(emailData.html),
        html: emailData.html,
        cc: emailData.cc,
        bcc: emailData.bcc,
        attachments: emailData.attachments
      };

      const info = await transporter.sendMail(mailOptions);

      const result = {
        success: true,
        messageId: info.messageId,
        response: info.response,
        previewUrl: this.useEthereal ? nodemailer.getTestMessageUrl(info) : null
      };

      logger.info('Email sent successfully', {
        messageId: info.messageId,
        to: emailData.to,
        subject: emailData.subject
      });

      return result;

    } catch (error) {
      logger.error('Email sending failed:', {
        to: emailData.to,
        subject: emailData.subject,
        error: error.message
      });

      return {
        success: false,
        error: error.message,
        code: error.code
      };
    }
  }

  async sendBulkEmails(emails) {
    const results = {
      successful: [],
      failed: []
    };

    for (const email of emails) {
      try {
        const result = await this.sendEmail(email);
        if (result.success) {
          results.successful.push({
            to: email.to,
            messageId: result.messageId
          });
        } else {
          results.failed.push({
            to: email.to,
            error: result.error
          });
        }
      } catch (error) {
        results.failed.push({
          to: email.to,
          error: error.message
        });
      }
    }

    return results;
  }

  async getStatus(messageId) {
    // Trong thực tế, bạn sẽ tích hợp với webhook của email provider
    // Ở đây trả về mock data cho demo
    return {
      messageId,
      status: 'delivered',
      deliveredAt: new Date(),
      opens: Math.floor(Math.random() * 5),
      clicks: Math.floor(Math.random() * 3)
    };
  }

  stripHTML(html) {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

module.exports = EmailProvider;