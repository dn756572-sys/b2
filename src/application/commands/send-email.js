class SendEmailCommand {
  constructor({
    userId,
    to,
    subject,
    body,
    templateName = null,
    variables = {},
    options = {}
  }) {
    this.userId = userId;
    this.to = to;
    this.subject = subject;
    this.body = body;
    this.templateName = templateName;
    this.variables = variables;
    this.options = options;
    this.timestamp = new Date();
    this.commandType = 'SEND_EMAIL';

    this.validate();
  }

  validate() {
    if (!this.to) {
      throw new Error('Email recipient is required');
    }

    if (!this.subject && !this.templateName) {
      throw new Error('Email subject or template name is required');
    }

    if (!this.body && !this.templateName) {
      throw new Error('Email body or template name is required');
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.to)) {
      throw new Error('Invalid email address');
    }
  }

  toJSON() {
    return {
      userId: this.userId,
      to: this.to,
      subject: this.subject,
      body: this.body,
      templateName: this.templateName,
      variables: this.variables,
      options: this.options,
      timestamp: this.timestamp,
      commandType: this.commandType
    };
  }
}

module.exports = SendEmailCommand;