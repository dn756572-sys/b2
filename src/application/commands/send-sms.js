class SendSMSCommand {
  constructor({
    userId,
    to,
    body,
    templateName = null,
    variables = {},
    options = {}
  }) {
    this.userId = userId;
    this.to = to;
    this.body = body;
    this.templateName = templateName;
    this.variables = variables;
    this.options = options;
    this.timestamp = new Date();
    this.commandType = 'SEND_SMS';

    this.validate();
  }

  validate() {
    if (!this.to) {
      throw new Error('SMS recipient is required');
    }

    if (!this.body && !this.templateName) {
      throw new Error('SMS body or template name is required');
    }

    // Validate phone number format (basic)
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    if (!phoneRegex.test(this.to.replace(/\s/g, ''))) {
      throw new Error('Invalid phone number format');
    }

    // Validate body length
    if (this.body && this.body.length > 160) {
      throw new Error('SMS body cannot exceed 160 characters');
    }
  }

  toJSON() {
    return {
      userId: this.userId,
      to: this.to,
      body: this.body,
      templateName: this.templateName,
      variables: this.variables,
      options: this.options,
      timestamp: this.timestamp,
      commandType: this.commandType
    };
  }
}

module.exports = SendSMSCommand;