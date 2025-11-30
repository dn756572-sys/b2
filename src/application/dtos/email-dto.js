class EmailDTO {
  constructor({
    to,
    subject,
    body,
    htmlBody = null,
    from = null,
    replyTo = null,
    cc = [],
    bcc = [],
    attachments = [],
    metadata = {}
  }) {
    this.to = to;
    this.subject = subject;
    this.body = body;
    this.htmlBody = htmlBody;
    this.from = from || process.env.EMAIL_FROM || 'noreply@foodordering.com';
    this.replyTo = replyTo;
    this.cc = cc;
    this.bcc = bcc;
    this.attachments = attachments;
    this.metadata = metadata;
  }

  validate() {
    const errors = [];

    if (!this.to) {
      errors.push('Recipient email is required');
    }

    if (!this.subject) {
      errors.push('Email subject is required');
    }

    if (!this.body && !this.htmlBody) {
      errors.push('Email body or HTML body is required');
    }

    // Validate email formats
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(this.to)) {
      errors.push('Invalid recipient email format');
    }

    if (this.from && !emailRegex.test(this.from)) {
      errors.push('Invalid sender email format');
    }

    if (errors.length > 0) {
      throw new Error(`Email validation failed: ${errors.join(', ')}`);
    }
  }

  toProviderFormat(provider) {
    const baseEmail = {
      to: this.to,
      subject: this.subject,
      from: this.from,
      replyTo: this.replyTo,
      cc: this.cc,
      bcc: this.bcc,
      metadata: this.metadata
    };

    switch (provider) {
      case 'sendgrid':
        return {
          ...baseEmail,
          content: [
            {
              type: this.htmlBody ? 'text/html' : 'text/plain',
              value: this.htmlBody || this.body
            }
          ],
          attachments: this.attachments.map(att => ({
            content: att.content,
            filename: att.filename,
            type: att.type,
            disposition: 'attachment'
          }))
        };

      case 'mailgun':
        return {
          ...baseEmail,
          html: this.htmlBody,
          text: this.body,
          attachment: this.attachments
        };

      default:
        return {
          ...baseEmail,
          text: this.body,
          html: this.htmlBody,
          attachments: this.attachments
        };
    }
  }

  static fromTemplate(template, variables) {
    const compiled = template.compile(variables);
    
    return new EmailDTO({
      to: variables.email,
      subject: compiled.subject,
      body: compiled.body,
      htmlBody: compiled.body, // Assume template provides HTML
      metadata: {
        templateId: template.templateId,
        templateName: template.name,
        variables
      }
    });
  }
}

module.exports = EmailDTO;