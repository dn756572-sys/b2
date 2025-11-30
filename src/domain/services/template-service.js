class TemplateService {
  constructor(templateRepository) {
    this.templateRepository = templateRepository;
  }

  async createTemplate(templateData) {
    // Kiểm tra template name đã tồn tại chưa
    const existingTemplate = await this.templateRepository.findByName(templateData.name);
    if (existingTemplate) {
      throw new Error(`Template with name '${templateData.name}' already exists`);
    }

    return templateData;
  }

  async updateTemplate(templateId, updateData) {
    const existingTemplate = await this.templateRepository.findById(templateId);
    if (!existingTemplate) {
      throw new Error(`Template not found: ${templateId}`);
    }

    // Nếu update name, kiểm tra trùng
    if (updateData.name && updateData.name !== existingTemplate.name) {
      const nameExists = await this.templateRepository.findByName(updateData.name);
      if (nameExists) {
        throw new Error(`Template with name '${updateData.name}' already exists`);
      }
    }

    return { ...existingTemplate, ...updateData };
  }

  extractVariablesFromTemplate(body, subject = null) {
    const variableRegex = /{{(\w+)}}/g;
    const variables = new Set();

    // Extract từ body
    let match;
    while ((match = variableRegex.exec(body)) !== null) {
      variables.add(match[1]);
    }

    // Extract từ subject
    if (subject) {
      variableRegex.lastIndex = 0; // Reset regex
      while ((match = variableRegex.exec(subject)) !== null) {
        variables.add(match[1]);
      }
    }

    return Array.from(variables);
  }

  validateTemplateVariables(template, providedVariables) {
    const missingVariables = template.variables.filter(variable => !providedVariables[variable]);
    if (missingVariables.length > 0) {
      throw new Error(`Missing required variables: ${missingVariables.join(', ')}`);
    }

    const extraVariables = Object.keys(providedVariables).filter(variable => !template.variables.includes(variable));
    if (extraVariables.length > 0) {
      console.warn(`Extra variables provided: ${extraVariables.join(', ')}`);
    }

    return true;
  }

  async duplicateTemplate(templateId, newName) {
    const template = await this.templateRepository.findById(templateId);
    if (!template) {
      throw new Error(`Template not found: ${templateId}`);
    }

    const nameExists = await this.templateRepository.findByName(newName);
    if (nameExists) {
      throw new Error(`Template with name '${newName}' already exists`);
    }

    const duplicatedTemplate = {
      ...template,
      name: newName,
      version: 1,
      isActive: true
    };

    delete duplicatedTemplate.templateId;
    delete duplicatedTemplate.createdAt;
    delete duplicatedTemplate.updatedAt;

    return duplicatedTemplate;
  }
}

module.exports = TemplateService;