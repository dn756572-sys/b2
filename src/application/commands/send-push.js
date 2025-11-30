class SendPushCommand {
  constructor({
    userId,
    deviceToken,
    title,
    body,
    data = {},
    templateName = null,
    variables = {},
    options = {}
  }) {
    this.userId = userId;
    this.deviceToken = deviceToken;
    this.title = title;
    this.body = body;
    this.data = data;
    this.templateName = templateName;
    this.variables = variables;
    this.options = options;
    this.timestamp = new Date();
    this.commandType = 'SEND_PUSH';

    this.validate();
  }

  validate() {
    if (!this.deviceToken) {
      throw new Error('Device token is required for push notifications');
    }

    if (!this.title) {
      throw new Error('Push notification title is required');
    }

    if (!this.body && !this.templateName) {
      throw new Error('Push notification body or template name is required');
    }

    // Validate title length
    if (this.title.length > 50) {
      throw new Error('Push title cannot exceed 50 characters');
    }

    // Validate body length
    if (this.body && this.body.length > 100) {
      throw new Error('Push body cannot exceed 100 characters');
    }
  }

  toJSON() {
    return {
      userId: this.userId,
      deviceToken: this.deviceToken,
      title: this.title,
      body: this.body,
      data: this.data,
      templateName: this.templateName,
      variables: this.variables,
      options: this.options,
      timestamp: this.timestamp,
      commandType: this.commandType
    };
  }
}

module.exports = SendPushCommand;