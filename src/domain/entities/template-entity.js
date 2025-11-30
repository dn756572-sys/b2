const { v4: uuidv4 } = require('uuid');
const { NotificationType } = require('../value-objects/notification-type');

class TemplateEntity {
  constructor({
    templateId = uuidv4(),
    name,
    type,
    subject = null,
    body,
    variables = [],
    isActive = true,
    description = null,
    version = 1,
    createdAt = new Date(),
    updatedAt = new Date()
  }) {
    this.templateId = templateId;
    this.name = name;
    this.type = type;
    this.subject = subject;
    this.body = body;
    this.variables = variables;
    this.isActive = isActive;
    this.description = description;
    this.version = version;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    
    this.validate();
  }

  validate() {
    if (!this.name || this.name.trim().length === 0) {
      throw new Error('Template name is required');
    }
    if (!Object.values(NotificationType).includes(this.type)) {
      throw new Error('Invalid template type');
    }
    if (!this.body || this.body.trim().length === 0) {
      throw new Error('Template body is required');
    }
    if (this.type === NotificationType.EMAIL && !this.subject) {
      throw new Error('Email templates require a subject');
    }
  }

  compile(variables = {}) {
    let compiledBody = this.body;
    let compiledSubject = this.subject;

    // Validate required variables
    const missingVariables = this.variables.filter(variable => !variables[variable]);
    if (missingVariables.length > 0) {
      throw new Error(`Missing required variables: ${missingVariables.join(', ')}`);
    }

    // Replace variables in body
    this.variables.forEach(variable => {
      const placeholder = `{{${variable}}}`;
      compiledBody = compiledBody.replace(new RegExp(placeholder, 'g'), variables[variable]);
    });

    // Replace variables in subject (for email)
    if (compiledSubject) {
      this.variables.forEach(variable => {
        const placeholder = `{{${variable}}}`;
        compiledSubject = compiledSubject.replace(new RegExp(placeholder, 'g'), variables[variable]);
      });
    }

    return {
      subject: compiledSubject,
      body: compiledBody
    };
  }

  deactivate() {
    this.isActive = false;
    this.updatedAt = new Date();
  }

  activate() {
    this.isActive = true;
    this.updatedAt = new Date();
  }

  updateVersion(newBody, newSubject = null) {
    this.body = newBody;
    if (newSubject) this.subject = newSubject;
    this.version += 1;
    this.updatedAt = new Date();
  }

  toJSON() {
    return {
      templateId: this.templateId,
      name: this.name,
      type: this.type,
      subject: this.subject,
      body: this.body,
      variables: this.variables,
      isActive: this.isActive,
      description: this.description,
      version: this.version,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = TemplateEntity;