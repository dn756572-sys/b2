-- Order Service: Seed Data
USE OrderServiceDB;
GO

-- Clear existing data
DELETE FROM CartItems;
DELETE FROM Carts;
DELETE FROM OrderStatusHistory;
DELETE FROM OrderItems;
DELETE FROM Orders;
GO

-- Insert sample orders
INSERT INTO Orders (OrderId, UserId, OrderNumber, TotalAmount, Status, DeliveryAddress, EstimatedDeliveryTime) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'ORD-001', 25.97, 'Delivered', 
 '{"addressLine1": "123 Đường Lê Lợi", "addressLine2": "Phường Bến Nghé", "city": "Hồ Chí Minh", "state": "HCMC", "zipCode": "700000", "country": "Vietnam"}', 
 DATEADD(MINUTE, 45, GETDATE())),

('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 'ORD-002', 18.98, 'Preparing', 
 '{"addressLine1": "789 Tràng Tiền", "addressLine2": "Phường Tràng Tiền", "city": "Hà Nội", "state": "HN", "zipCode": "100000", "country": "Vietnam"}', 
 DATEADD(MINUTE, 40, GETDATE())),

('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', 'ORD-003', 32.95, 'Confirmed', 
 '{"addressLine1": "456 Nguyễn Huệ", "addressLine2": "Phường Bến Thành", "city": "Hồ Chí Minh", "state": "HCMC", "zipCode": "700001", "country": "Vietnam"}', 
 DATEADD(MINUTE, 50, GETDATE()));
GO

-- Insert order items
INSERT INTO OrderItems (OrderId, ProductId, ProductName, Quantity, UnitPrice, TotalPrice, SpecialInstructions) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Pizza Margherita', 1, 12.99, 12.99, 'Thêm phô mai'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '88888888-8888-8888-8888-888888888888', 'Coca Cola', 2, 1.99, 3.98, NULL),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '66666666-6666-6666-6666-666666666666', 'Phở Bò', 1, 5.99, 5.99, 'Ít hành'),

('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '44444444-4444-4444-4444-444444444444', 'Burger Bò Phô Mai', 2, 8.99, 17.98, 'Không ớt'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '99999999-9999-9999-9999-999999999999', 'Trà Đào', 1, 2.99, 2.99, 'Ít đường'),

('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', 'Pizza Pepperoni', 2, 15.99, 31.98, 'Cắt 8 miếng'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Cà Phê Sữa Đá', 1, 2.49, 2.49, 'Ít sữa');
GO

-- Insert order status history
INSERT INTO OrderStatusHistory (OrderId, Status, Notes) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pending', 'Đơn hàng được tiếp nhận'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Confirmed', 'Thanh toán thành công'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Preparing', 'Đang chuẩn bị món'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'OutForDelivery', 'Đang giao hàng'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Delivered', 'Giao hàng thành công'),

('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Pending', 'Đơn hàng được tiếp nhận'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Confirmed', 'Thanh toán thành công'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Preparing', 'Đang chuẩn bị món'),

('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Pending', 'Đơn hàng được tiếp nhận'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Confirmed', 'Thanh toán thành công');
GO

-- Insert sample carts
INSERT INTO Carts (CartId, UserId) VALUES
('dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-3333-3333-3333-333333333333'),
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '44444444-4444-4444-4444-444444444444');
GO

-- Insert cart items
INSERT INTO CartItems (CartId, ProductId, Quantity) VALUES
('dddddddd-dddd-dddd-dddd-dddddddddddd', '55555555-5555-5555-5555-555555555555', 1),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '88888888-8888-8888-8888-888888888888', 2),
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '33333333-3333-3333-3333-333333333333', 1),
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '99999999-9999-9999-9999-999999999999', 3);
GO

PRINT 'Order service seed data inserted successfully';