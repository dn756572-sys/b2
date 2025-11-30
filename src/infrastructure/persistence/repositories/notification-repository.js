const { sql } = require('../database/sql-server-client');
const NotificationModel = require('../models/notification-model');

class NotificationRepository {
  async save(notification) {
    const modelData = NotificationModel.fromEntity(notification);
    
    if (notification.notificationId) {
      // Update existing notification
      const query = `
        UPDATE notifications 
        SET title = @title, message = @message, type = @type, priority = @priority,
            status = @status, metadata = @metadata, related_entity_type = @related_entity_type,
            related_entity_id = @related_entity_id, scheduled_for = @scheduled_for,
            sent_at = @sent_at, read_at = @read_at, updated_at = GETDATE()
        WHERE notification_id = @notification_id
      `;
      
      await sql.query(query, modelData);
      return notification;
    } else {
      // Insert new notification
      const query = `
        INSERT INTO notifications (user_id, title, message, type, priority, status, 
                                  metadata, related_entity_type, related_entity_id, 
                                  scheduled_for, sent_at, read_at)
        OUTPUT INSERTED.*
        VALUES (@user_id, @title, @message, @type, @priority, @status, 
                @metadata, @related_entity_type, @related_entity_id,
                @scheduled_for, @sent_at, @read_at)
      `;
      
      const result = await sql.query(query, modelData);
      return NotificationModel.toEntity(result.recordset[0]);
    }
  }

  async findById(notificationId) {
    const query = 'SELECT * FROM notifications WHERE notification_id = @notification_id';
    const result = await sql.query(query, { notification_id: notificationId });
    
    if (result.recordset.length === 0) {
      return null;
    }
    
    return NotificationModel.toEntity(result.recordset[0]);
  }

  async findByUserId(userId, filters = {}, pagination = {}) {
    let query = 'SELECT * FROM notifications WHERE user_id = @user_id';
    const params = { user_id: userId };

    // Apply filters
    if (filters.type) {
      query += ' AND type = @type';
      params.type = filters.type;
    }

    if (filters.status) {
      query += ' AND status = @status';
      params.status = filters.status;
    }

    if (filters.readAt === null) {
      query += ' AND read_at IS NULL';
    }

    if (filters.startDate) {
      query += ' AND created_at >= @start_date';
      params.start_date = filters.startDate;
    }

    if (filters.endDate) {
      query += ' AND created_at <= @end_date';
      params.end_date = filters.endDate;
    }

    // Apply sorting
    query += ' ORDER BY created_at DESC';

    // Apply pagination
    if (pagination.limit) {
      query += ' OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY';
      params.offset = pagination.offset || 0;
      params.limit = pagination.limit;
    }

    const result = await sql.query(query, params);
    return result.recordset.map(row => NotificationModel.toEntity(row));
  }

  async findPendingNotifications(limit = 100) {
    const query = `
      SELECT TOP (@limit) * 
      FROM notifications 
      WHERE status = 'pending' 
        AND (scheduled_for IS NULL OR scheduled_for <= GETDATE())
      ORDER BY 
        CASE priority 
          WHEN 'urgent' THEN 1
          WHEN 'high' THEN 2
          WHEN 'medium' THEN 3
          WHEN 'low' THEN 4
        END,
        created_at ASC
    `;

    const result = await sql.query(query, { limit });
    return result.recordset.map(row => NotificationModel.toEntity(row));
  }

  async markAsSent(notificationId, sentAt = new Date()) {
    const query = `
      UPDATE notifications 
      SET status = 'sent', sent_at = @sent_at, updated_at = GETDATE()
      WHERE notification_id = @notification_id
    `;
    
    await sql.query(query, {
      notification_id: notificationId,
      sent_at: sentAt
    });
  }

  async markAsFailed(notificationId) {
    const query = `
      UPDATE notifications 
      SET status = 'failed', updated_at = GETDATE()
      WHERE notification_id = @notification_id
    `;
    
    await sql.query(query, { notification_id: notificationId });
  }

  async markAsRead(notificationId, readAt = new Date()) {
    const query = `
      UPDATE notifications 
      SET read_at = @read_at, updated_at = GETDATE()
      WHERE notification_id = @notification_id
    `;
    
    await sql.query(query, {
      notification_id: notificationId,
      read_at: readAt
    });
  }

  async getStats(userId, days = 30) {
    const query = `
      SELECT 
        type,
        status,
        COUNT(*) as count
      FROM notifications 
      WHERE user_id = @user_id 
        AND created_at >= DATEADD(day, -@days, GETDATE())
      GROUP BY type, status
    `;

    const result = await sql.query(query, {
      user_id: userId,
      days: days
    });

    return result.recordset;
  }

  async deleteOldNotifications(days = 90) {
    const query = `
      DELETE FROM notifications 
      WHERE created_at < DATEADD(day, -@days, GETDATE())
        AND status IN ('sent', 'failed', 'read')
    `;
    
    const result = await sql.query(query, { days });
    return result.rowsAffected[0];
  }
}

module.exports = NotificationRepository;