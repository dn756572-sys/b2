const { sql } = require('../database/sql-server-client');
const TemplateModel = require('../models/template-model');

class TemplateRepository {
  async save(template) {
    const modelData = TemplateModel.fromEntity(template);
    
    if (template.templateId) {
      // Update existing template
      const query = `
        UPDATE templates 
        SET name = @name, type = @type, subject = @subject, body = @body,
            variables = @variables, is_active = @is_active, description = @description,
            version = @version, updated_at = GETDATE()
        WHERE template_id = @template_id
      `;
      
      await sql.query(query, modelData);
      return template;
    } else {
      // Insert new template
      const query = `
        INSERT INTO templates (name, type, subject, body, variables, is_active, description, version)
        OUTPUT INSERTED.*
        VALUES (@name, @type, @subject, @body, @variables, @is_active, @description, @version)
      `;
      
      const result = await sql.query(query, modelData);
      return TemplateModel.toEntity(result.recordset[0]);
    }
  }

  async findById(templateId) {
    const query = 'SELECT * FROM templates WHERE template_id = @template_id';
    const result = await sql.query(query, { template_id: templateId });
    
    if (result.recordset.length === 0) {
      return null;
    }
    
    return TemplateModel.toEntity(result.recordset[0]);
  }

  async findByName(name) {
    const query = 'SELECT * FROM templates WHERE name = @name';
    const result = await sql.query(query, { name });
    
    if (result.recordset.length === 0) {
      return null;
    }
    
    return TemplateModel.toEntity(result.recordset[0]);
  }

  async findActiveByName(name) {
    const query = 'SELECT * FROM templates WHERE name = @name AND is_active = 1';
    const result = await sql.query(query, { name });
    
    if (result.recordset.length === 0) {
      return null;
    }
    
    return TemplateModel.toEntity(result.recordset[0]);
  }

  async findAll(filters = {}, pagination = {}) {
    let query = 'SELECT * FROM templates WHERE 1=1';
    const params = {};

    // Apply filters
    if (filters.type) {
      query += ' AND type = @type';
      params.type = filters.type;
    }

    if (filters.isActive !== undefined) {
      query += ' AND is_active = @is_active';
      params.is_active = filters.isActive;
    }

    if (filters.searchTerm) {
      query += ' AND (name LIKE @search OR description LIKE @search)';
      params.search = `%${filters.searchTerm}%`;
    }

    // Apply sorting
    query += ' ORDER BY name ASC';

    // Apply pagination
    if (pagination.limit) {
      query += ' OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY';
      params.offset = pagination.offset || 0;
      params.limit = pagination.limit;
    }

    const result = await sql.query(query, params);
    return result.recordset.map(row => TemplateModel.toEntity(row));
  }

  async findByType(type) {
    const query = 'SELECT * FROM templates WHERE type = @type AND is_active = 1 ORDER BY name ASC';
    const result = await sql.query(query, { type });
    
    return result.recordset.map(row => TemplateModel.toEntity(row));
  }

  async deactivate(templateId) {
    const query = `
      UPDATE templates 
      SET is_active = 0, updated_at = GETDATE()
      WHERE template_id = @template_id
    `;
    
    await sql.query(query, { template_id: templateId });
  }

  async activate(templateId) {
    const query = `
      UPDATE templates 
      SET is_active = 1, updated_at = GETDATE()
      WHERE template_id = @template_id
    `;
    
    await sql.query(query, { template_id: templateId });
  }

  async getUsageStats(days = 30) {
    const query = `
      SELECT 
        t.template_id,
        t.name,
        t.type,
        COUNT(n.notification_id) as usage_count
      FROM templates t
      LEFT JOIN notifications n ON n.metadata LIKE '%' + t.name + '%'
        AND n.created_at >= DATEADD(day, -@days, GETDATE())
      GROUP BY t.template_id, t.name, t.type
      ORDER BY usage_count DESC
    `;

    const result = await sql.query(query, { days });
    return result.recordset;
  }
}

module.exports = TemplateRepository;