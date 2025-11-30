-- Notification Service: Seed Data
USE NotificationServiceDB;
GO

-- Clear existing data
DELETE FROM Notifications;
DELETE FROM NotificationPreferences;
GO

-- Insert notification preferences
INSERT INTO NotificationPreferences (UserId, EmailNotifications, SMSNotifications, PushNotifications, OrderUpdates, Promotions) VALUES
('22222222-2222-2222-2222-222222222222', 1, 0, 1, 1, 1),
('33333333-3333-3333-3333-333333333333', 1, 1, 1, 1, 0),
('44444444-4444-4444-4444-444444444444', 1, 0, 1, 1, 1);
GO

-- Insert sample notifications
INSERT INTO Notifications (UserId, Title, Message, Type, Status, RelatedEntityType, RelatedEntityId, SentAt) VALUES
('22222222-2222-2222-2222-222222222222', 'Đơn hàng đã xác nhận', 'Đơn hàng ORD-001 của bạn đã được xác nhận thành công. Tổng tiền: 25.97 VND', 'Email', 'Sent', 'Order', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', GETDATE()),
('22222222-2222-2222-2222-222222222222', 'Đơn hàng đang được giao', 'Đơn hàng ORD-001 đang trên đường giao đến bạn. Dự kiến: 45 phút', 'Push', 'Sent', 'Order', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', DATEADD(MINUTE, 30, GETDATE())),
('33333333-3333-3333-3333-333333333333', 'Đơn hàng đã xác nhận', 'Đơn hàng ORD-002 của bạn đã được xác nhận. Tổng tiền: 18.98 VND', 'SMS', 'Sent', 'Order', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', GETDATE()),
('22222222-2222-2222-2222-222222222222', 'Ưu đãi đặc biệt', 'Giảm 20% cho đơn hàng tiếp theo! Mã: WELCOME20', 'Push', 'Sent', 'Promotion', NULL, GETDATE());
GO

PRINT 'Notification service seed data inserted successfully';