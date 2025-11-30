class ManageTemplatesUseCase {
  constructor({ templateRepository, templateService }) {
    this.templateRepository = templateRepository;
    this.templateService = templateService;
  }

  async createTemplate(command) {
    const {
      name,
      type,
      subject,
      body,
      description,
      variables
    } = command;

    // 1. Validate và tạo template data
    const templateData = await this.templateService.createTemplate({
      name,
      type,
      subject,
      body,
      description,
      variables: variables || this.templateService.extractVariablesFromTemplate(body, subject)
    });

    // 2. Tạo template entity
    const template = new (require('../../domain/entities/template-entity'))(templateData);

    // 3. Lưu template
    const savedTemplate = await this.templateRepository.save(template);

    // 4. Publish event
    if (require('../../infrastructure/events/event-publisher').getInstance()) {
      await require('../../infrastructure/events/event-publisher').getInstance().publish('template.created', {
        templateId: savedTemplate.templateId,
        name: savedTemplate.name,
        type: savedTemplate.type
      });
    }

    return savedTemplate;
  }

  async updateTemplate(command) {
    const { templateId, updates } = command;

    // 1. Lấy template hiện tại
    const existingTemplate = await this.templateRepository.findById(templateId);
    if (!existingTemplate) {
      throw new Error('Template not found');
    }

    // 2. Validate và cập nhật
    const updatedData = await this.templateService.updateTemplate(templateId, updates);
    
    // 3. Nếu body thay đổi, extract variables mới
    if (updates.body) {
      updatedData.variables = this.templateService.extractVariablesFromTemplate(
        updates.body, 
        updates.subject || existingTemplate.subject
      );
    }

    // 4. Cập nhật version nếu có thay đổi quan trọng
    if (updates.body || updates.subject) {
      updatedData.version = existingTemplate.version + 1;
    }

    updatedData.updatedAt = new Date();

    // 5. Lưu template đã cập nhật
    const updatedTemplate = await this.templateRepository.save(updatedData);

    // 6. Publish event
    if (require('../../infrastructure/events/event-publisher').getInstance()) {
      await require('../../infrastructure/events/event-publisher').getInstance().publish('template.updated', {
        templateId: updatedTemplate.templateId,
        name: updatedTemplate.name,
        version: updatedTemplate.version
      });
    }

    return updatedTemplate;
  }

  async deleteTemplate(command) {
    const { templateId } = command;

    const template = await this.templateRepository.findById(templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    // Soft delete bằng cách deactivate
    template.deactivate();
    await this.templateRepository.save(template);

    // Publish event
    if (require('../../infrastructure/events/event-publisher').getInstance()) {
      await require('../../infrastructure/events/event-publisher').getInstance().publish('template.deleted', {
        templateId: template.templateId,
        name: template.name
      });
    }

    return { success: true, templateId };
  }

  async duplicateTemplate(command) {
    const { templateId, newName } = command;

    const duplicatedData = await this.templateService.duplicateTemplate(templateId, newName);
    const newTemplate = new (require('../../domain/entities/template-entity'))(duplicatedData);
    
    const savedTemplate = await this.templateRepository.save(newTemplate);

    // Publish event
    if (require('../../infrastructure/events/event-publisher').getInstance()) {
      await require('../../infrastructure/events/event-publisher').getInstance().publish('template.created', {
        templateId: savedTemplate.templateId,
        name: savedTemplate.name,
        type: savedTemplate.type,
        duplicatedFrom: templateId
      });
    }

    return savedTemplate;
  }
}

module.exports = ManageTemplatesUseCase;