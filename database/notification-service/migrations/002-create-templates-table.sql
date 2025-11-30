-- Notification Service: Create Templates Table
USE NotificationServiceDB;
GO

-- Bảng template
CREATE TABLE NotificationTemplates (
    TemplateId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TemplateName NVARCHAR(100) NOT NULL,
    TemplateType NVARCHAR(50) NOT NULL 
        CHECK (TemplateType IN ('Email', 'SMS', 'Push')),
    Subject NVARCHAR(255),
    Body NVARCHAR(MAX) NOT NULL,
    Variables NVARCHAR(MAX),
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Index
CREATE INDEX IX_NotificationTemplates_TemplateType ON NotificationTemplates(TemplateType);
CREATE INDEX IX_NotificationTemplates_IsActive ON NotificationTemplates(IsActive);
GO

-- Insert default templates
INSERT INTO NotificationTemplates (TemplateId, TemplateName, TemplateType, Subject, Body, Variables) VALUES
(NEWID(), 'Order Confirmation', 'Email', 'Xác nhận đơn hàng - {{OrderNumber}}', 
'<h1>Xác nhận đơn hàng</h1><p>Kính chào {{CustomerName}},</p><p>Đơn hàng {{OrderNumber}} của bạn đã được xác nhận thành công.</p><p>Tổng tiền: {{TotalAmount}}</p><p>Cảm ơn bạn đã sử dụng dịch vụ!</p>',
'["OrderNumber", "CustomerName", "TotalAmount"]'),

(NEWID(), 'Order Status Update', 'SMS', NULL,
'Đơn hàng {{OrderNumber}} của bạn đã được cập nhật: {{Status}}. Chi tiết: {{TrackingUrl}}',
'["OrderNumber", "Status", "TrackingUrl"]'),

(NEWID(), 'Promotion', 'Push', 'Ưu đãi đặc biệt!',
'Giảm 20% cho đơn hàng tiếp theo! Mã: WELCOME20. Áp dụng đến hết tháng.',
'[]');
GO

PRINT 'NotificationTemplates table created and seeded successfully';