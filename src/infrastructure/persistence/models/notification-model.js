const { sql } = require('../database/sql-server-client');

class NotificationModel {
  static async createTable() {
    const query = `
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='notifications' AND xtype='U')
      CREATE TABLE notifications (
        notification_id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        user_id UNIQUEIDENTIFIER NOT NULL,
        title NVARCHAR(255) NOT NULL,
        message NVARCHAR(1000) NOT NULL,
        type NVARCHAR(50) NOT NULL CHECK (type IN ('email', 'sms', 'push', 'in_app')),
        priority NVARCHAR(20) NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
        status NVARCHAR(50) NOT NULL CHECK (status IN ('pending', 'sent', 'failed', 'read')),
        metadata NVARCHAR(MAX),
        related_entity_type NVARCHAR(50),
        related_entity_id UNIQUEIDENTIFIER,
        scheduled_for DATETIME2,
        sent_at DATETIME2,
        read_at DATETIME2,
        created_at DATETIME2 DEFAULT GETDATE(),
        updated_at DATETIME2 DEFAULT GETDATE()
      )
    `;
    await sql.query(query);
  }

  static async toEntity(row) {
    const NotificationEntity = require('../../../../domain/entities/notification-entity');
    
    return new NotificationEntity({
      notificationId: row.notification_id,
      userId: row.user_id,
      title: row.title,
      message: row.message,
      type: row.type,
      priority: row.priority,
      status: row.status,
      metadata: row.metadata ? JSON.parse(row.metadata) : {},
      relatedEntityType: row.related_entity_type,
      relatedEntityId: row.related_entity_id,
      scheduledFor: row.scheduled_for,
      sentAt: row.sent_at,
      readAt: row.read_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    });
  }

  static fromEntity(notification) {
    return {
      notification_id: notification.notificationId,
      user_id: notification.userId,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      priority: notification.priority,
      status: notification.status,
      metadata: JSON.stringify(notification.metadata || {}),
      related_entity_type: notification.relatedEntityType,
      related_entity_id: notification.relatedEntityId,
      scheduled_for: notification.scheduledFor,
      sent_at: notification.sentAt,
      read_at: notification.readAt,
      created_at: notification.createdAt,
      updated_at: notification.updatedAt
    };
  }
}

module.exports = NotificationModel;