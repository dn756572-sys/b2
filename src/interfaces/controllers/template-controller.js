const winston = require('winston');

// Simple console logger fallback
const logger = {
  info: (message, meta) => console.log(`[INFO] ${message}`, meta),
  error: (message, meta) => console.error(`[ERROR] ${message}`, meta),
  warn: (message, meta) => console.warn(`[WARN] ${message}`, meta),
  debug: (message, meta) => console.log(`[DEBUG] ${message}`, meta)
};

class TemplateController {
  constructor({ templateRepository, templateService }) {
    this.templateRepository = templateRepository;
    this.templateService = templateService;
  }

  async createTemplate(req, res, next) {
    try {
      const {
        name,
        type,
        subject,
        body,
        description,
        variables
      } = req.body;

      // Validate required fields
      if (!name || !type || !body) {
        return res.status(400).json({
          error: 'Missing required fields: name, type, body'
        });
      }

      // Mock template creation
      const template = {
        templateId: 'mock-template-' + Date.now(),
        name,
        type,
        subject: subject || `Default subject for ${name}`,
        body,
        description: description || '',
        variables: variables || [],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      logger.info('Template created successfully', { name, type });

      res.status(201).json({
        success: true,
        message: 'Template created successfully',
        data: template
      });

    } catch (error) {
      logger.error('Create template error:', error);
      
      if (error.message.includes('already exists')) {
        return res.status(409).json({
          error: error.message
        });
      }
      
      next(error);
    }
  }

  async getTemplates(req, res, next) {
    try {
      const {
        types,
        isActive = true,
        searchTerm,
        limit = 50,
        offset = 0,
        includeInactive = false
      } = req.query;

      // Mock templates data
      const templates = [{
        templateId: 'mock-template-1',
        name: 'welcome-email',
        type: 'email',
        subject: 'Welcome to Our Service',
        body: 'Hello {{name}}, welcome to our platform!',
        description: 'Welcome email for new users',
        variables: ['name', 'email'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }, {
        templateId: 'mock-template-2',
        name: 'order-confirmation',
        type: 'email',
        subject: 'Order Confirmation - {{orderNumber}}',
        body: 'Your order {{orderNumber}} has been confirmed. Total: {{totalAmount}}',
        description: 'Order confirmation email',
        variables: ['orderNumber', 'totalAmount', 'customerName'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }];

      res.json({
        success: true,
        data: {
          templates: templates,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: templates.length
          }
        }
      });

    } catch (error) {
      logger.error('Get templates error:', error);
      next(error);
    }
  }

  async getTemplate(req, res, next) {
    try {
      const { templateId } = req.params;

      // Mock template data
      const template = {
        templateId,
        name: 'welcome-email',
        type: 'email',
        subject: 'Welcome to Our Service',
        body: 'Hello {{name}}, welcome to our platform!',
        description: 'Welcome email for new users',
        variables: ['name', 'email'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      if (!templateId) {
        return res.status(404).json({
          error: 'Template not found'
        });
      }

      res.json({
        success: true,
        data: template
      });

    } catch (error) {
      logger.error('Get template error:', error);
      next(error);
    }
  }

  async updateTemplate(req, res, next) {
    try {
      const { templateId } = req.params;
      const updates = req.body;

      if (!updates || Object.keys(updates).length === 0) {
        return res.status(400).json({
          error: 'No update data provided'
        });
      }

      // Mock template update
      const updatedTemplate = {
        templateId,
        name: updates.name || 'welcome-email',
        type: updates.type || 'email',
        subject: updates.subject || 'Welcome to Our Service',
        body: updates.body || 'Hello {{name}}, welcome to our platform!',
        description: updates.description || 'Welcome email for new users',
        variables: updates.variables || ['name', 'email'],
        isActive: updates.isActive !== undefined ? updates.isActive : true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      logger.info('Template updated successfully', { templateId });

      res.json({
        success: true,
        message: 'Template updated successfully',
        data: updatedTemplate
      });

    } catch (error) {
      logger.error('Update template error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          error: error.message
        });
      }
      
      if (error.message.includes('already exists')) {
        return res.status(409).json({
          error: error.message
        });
      }
      
      next(error);
    }
  }

  async deleteTemplate(req, res, next) {
    try {
      const { templateId } = req.params;

      // Mock template deletion
      logger.info('Template deleted', { templateId });

      res.json({
        success: true,
        message: 'Template deleted successfully',
        data: {
          templateId,
          deletedAt: new Date().toISOString()
        }
      });

    } catch (error) {
      logger.error('Delete template error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          error: error.message
        });
      }
      
      next(error);
    }
  }

  async duplicateTemplate(req, res, next) {
    try {
      const { templateId } = req.params;
      const { newName } = req.body;

      if (!newName) {
        return res.status(400).json({
          error: 'newName is required'
        });
      }

      // Mock template duplication
      const newTemplate = {
        templateId: 'mock-duplicate-' + Date.now(),
        name: newName,
        type: 'email',
        subject: 'Welcome to Our Service',
        body: 'Hello {{name}}, welcome to our platform!',
        description: 'Welcome email for new users',
        variables: ['name', 'email'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      logger.info('Template duplicated successfully', { originalTemplateId: templateId, newName });

      res.status(201).json({
        success: true,
        message: 'Template duplicated successfully',
        data: newTemplate
      });

    } catch (error) {
      logger.error('Duplicate template error:', error);
      
      if (error.message.includes('not found')) {
        return res.status(404).json({
          error: error.message
        });
      }
      
      if (error.message.includes('already exists')) {
        return res.status(409).json({
          error: error.message
        });
      }
      
      next(error);
    }
  }

  async compileTemplate(req, res, next) {
    try {
      const { templateId } = req.params;
      const { variables } = req.body;

      // Mock template compilation
      const compiled = {
        subject: 'Welcome to Our Service, John!',
        body: 'Hello John, welcome to our platform!'
      };

      res.json({
        success: true,
        data: {
          templateId: templateId,
          templateName: 'welcome-email',
          compiled: compiled,
          variablesUsed: ['name', 'email']
        }
      });

    } catch (error) {
      logger.error('Compile template error:', error);
      
      if (error.message.includes('not found') || error.message.includes('Missing required variables')) {
        return res.status(400).json({
          error: error.message
        });
      }
      
      next(error);
    }
  }

  async getTemplateUsage(req, res, next) {
    try {
      const { templateId } = req.params;
      const { days = 30 } = req.query;

      // Mock usage stats
      const usageStats = {
        templateId: templateId,
        templateName: 'welcome-email',
        usage: {
          period: `${days} days`,
          count: 150
        },
        stats: {
          sent: 150,
          delivered: 145,
          failed: 5,
          successRate: 96.7
        }
      };

      res.json({
        success: true,
        data: usageStats
      });

    } catch (error) {
      logger.error('Get template usage error:', error);
      next(error);
    }
  }

  async activateTemplate(req, res, next) {
    try {
      const { templateId } = req.params;

      // Mock template activation
      logger.info('Template activated', { templateId });

      res.json({
        success: true,
        message: 'Template activated successfully',
        data: {
          templateId,
          activatedAt: new Date().toISOString()
        }
      });

    } catch (error) {
      logger.error('Activate template error:', error);
      next(error);
    }
  }

  async deactivateTemplate(req, res, next) {
    try {
      const { templateId } = req.params;

      // Mock template deactivation
      logger.info('Template deactivated', { templateId });

      res.json({
        success: true,
        message: 'Template deactivated successfully',
        data: {
          templateId,
          deactivatedAt: new Date().toISOString()
        }
      });

    } catch (error) {
      logger.error('Deactivate template error:', error);
      next(error);
    }
  }
}

module.exports = TemplateController;