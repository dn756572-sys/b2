class SMSDTO {
  constructor({
    to,
    body,
    from = null,
    mediaUrl = null,
    metadata = {}
  }) {
    this.to = to;
    this.body = body;
    this.from = from || process.env.SMS_FROM || 'FoodOrdering';
    this.mediaUrl = mediaUrl;
    this.metadata = metadata;
  }

  validate() {
    const errors = [];

    if (!this.to) {
      errors.push('Recipient phone number is required');
    }

    if (!this.body) {
      errors.push('SMS body is required');
    }

    if (this.body.length > 160) {
      errors.push('SMS body cannot exceed 160 characters');
    }

    // Basic phone number validation
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    if (!phoneRegex.test(this.to.replace(/\s/g, ''))) {
      errors.push('Invalid phone number format');
    }

    if (errors.length > 0) {
      throw new Error(`SMS validation failed: ${errors.join(', ')}`);
    }
  }

  toProviderFormat(provider) {
    const baseSMS = {
      to: this.to,
      body: this.body,
      from: this.from,
      metadata: this.metadata
    };

    switch (provider) {
      case 'twilio':
        return {
          ...baseSMS,
          to: this.to,
          from: this.from,
          body: this.body,
          mediaUrl: this.mediaUrl
        };

      default:
        return baseSMS;
    }
  }

  static fromTemplate(template, variables) {
    const compiled = template.compile(variables);
    
    return new SMSDTO({
      to: variables.phone,
      body: compiled.body,
      metadata: {
        templateId: template.templateId,
        templateName: template.name,
        variables
      }
    });
  }

  truncate() {
    // Ensure SMS doesn't exceed character limit
    if (this.body.length > 160) {
      this.body = this.body.substring(0, 157) + '...';
    }
    return this;
  }
}

module.exports = SMSDTO;