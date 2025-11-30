const { sql } = require('../database/sql-server-client');

class TemplateModel {
  static async createTable() {
    const query = `
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='templates' AND xtype='U')
      CREATE TABLE templates (
        template_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        name NVARCHAR(100) NOT NULL UNIQUE,
        type NVARCHAR(50) NOT NULL CHECK (type IN ('email', 'sms', 'push', 'in_app')),
        subject NVARCHAR(255),
        body NVARCHAR(MAX) NOT NULL,
        variables NVARCHAR(MAX),
        is_active BIT DEFAULT 1,
        description NVARCHAR(500),
        version INT DEFAULT 1,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      )
    `;
    await sql.query(query);
  }

  static async toEntity(row) {
    const TemplateEntity = require('../../../../domain/entities/template-entity');
    
    return new TemplateEntity({
      templateId: row.template_id,
      name: row.name,
      type: row.type,
      subject: row.subject,
      body: row.body,
      variables: row.variables ? JSON.parse(row.variables) : [],
      isActive: row.is_active,
      description: row.description,
      version: row.version,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    });
  }

  static fromEntity(template) {
    return {
      template_id: template.templateId,
      name: template.name,
      type: template.type,
      subject: template.subject,
      body: template.body,
      variables: JSON.stringify(template.variables || []),
      is_active: template.isActive,
      description: template.description,
      version: template.version,
      created_at: template.createdAt,
      updated_at: template.updatedAt
    };
  }
}

module.exports = TemplateModel;