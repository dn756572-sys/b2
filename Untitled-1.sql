=============================================
-- TẠO DATABASE CHO BACKEND SOA FOOD ORDERING
-- SQL Server: localhost, sa, 123456
-- =============================================

-- 1. TẠO CÁC DATABASE
USE master;
GO

-- Tạo database cho từng service
CREATE DATABASE UserServiceDB;
CREATE DATABASE CatalogServiceDB;
CREATE DATABASE OrderServiceDB;
CREATE DATABASE PaymentServiceDB;
CREATE DATABASE NotificationServiceDB;
GO

-- =============================================
-- 2. USER SERVICE DATABASE
-- =============================================
USE UserServiceDB;
GO

-- Bảng người dùng
CREATE TABLE Users (
    UserId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    Email NVARCHAR(255) UNIQUE NOT NULL,
    PasswordHash NVARCHAR(255) NOT NULL,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    PhoneNumber NVARCHAR(20),
    IsActive BIT DEFAULT 1,
    IsEmailVerified BIT DEFAULT 0,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng phân quyền
CREATE TABLE UserRoles (
    RoleId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Users(UserId) ON DELETE CASCADE,
    RoleName NVARCHAR(50) NOT NULL CHECK (RoleName IN ('Customer', 'Admin', 'Manager')),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng profile
CREATE TABLE UserProfiles (
    ProfileId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Users(UserId) ON DELETE CASCADE,
    DateOfBirth DATE,
    AvatarUrl NVARCHAR(500),
    Preferences NVARCHAR(MAX),
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng địa chỉ
CREATE TABLE Addresses (
    AddressId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Users(UserId) ON DELETE CASCADE,
    AddressLine1 NVARCHAR(255) NOT NULL,
    AddressLine2 NVARCHAR(255),
    City NVARCHAR(100) NOT NULL,
    State NVARCHAR(100) NOT NULL,
    ZipCode NVARCHAR(20) NOT NULL,
    Country NVARCHAR(100) NOT NULL DEFAULT 'Vietnam',
    IsDefault BIT DEFAULT 0,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- DỮ LIỆU MẪU USER SERVICE
INSERT INTO Users (UserId, Email, PasswordHash, FirstName, LastName, PhoneNumber, IsEmailVerified) VALUES
('11111111-1111-1111-1111-111111111111', 'admin@foodapp.com', '$2b$10$ExampleHash123', 'Admin', 'System', '0901234567', 1),
('22222222-2222-2222-2222-222222222222', 'customer1@gmail.com', '$2b$10$ExampleHash456', 'John', 'Doe', '0912345678', 1),
('33333333-3333-3333-3333-333333333333', 'customer2@gmail.com', '$2b$10$ExampleHash789', 'Jane', 'Smith', '0923456789', 1);

INSERT INTO UserRoles (UserId, RoleName) VALUES
('11111111-1111-1111-1111-111111111111', 'Admin'),
('22222222-2222-2222-2222-222222222222', 'Customer'),
('33333333-3333-3333-3333-333333333333', 'Customer');

INSERT INTO UserProfiles (UserId, DateOfBirth, AvatarUrl) VALUES
('22222222-2222-2222-2222-222222222222', '1990-01-15', '/avatars/john.jpg'),
('33333333-3333-3333-3333-333333333333', '1985-05-20', '/avatars/jane.jpg');

INSERT INTO Addresses (UserId, AddressLine1, City, State, ZipCode, IsDefault) VALUES
('22222222-2222-2222-2222-222222222222', '123 Đường Lê Lợi', 'Hồ Chí Minh', 'HCMC', '700000', 1),
('22222222-2222-2222-2222-222222222222', '456 Nguyễn Huệ', 'Hồ Chí Minh', 'HCMC', '700001', 0),
('33333333-3333-3333-3333-333333333333', '789 Tràng Tiền', 'Hà Nội', 'HN', '100000', 1);

-- =============================================
-- 3. CATALOG SERVICE DATABASE
-- =============================================
USE CatalogServiceDB;
GO

-- Bảng danh mục
CREATE TABLE Categories (
    CategoryId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    CategoryName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    ImageUrl NVARCHAR(500),
    DisplayOrder INT DEFAULT 0,
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng sản phẩm
CREATE TABLE Products (
    ProductId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    CategoryId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Categories(CategoryId),
    ProductName NVARCHAR(255) NOT NULL,
    Description NVARCHAR(1000),
    Price DECIMAL(10,2) NOT NULL,
    ImageUrl NVARCHAR(500),
    IsAvailable BIT DEFAULT 1,
    PreparationTime INT,
    Calories INT,
    Ingredients NVARCHAR(MAX),
    Allergens NVARCHAR(500),
    Tags NVARCHAR(500),
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng tồn kho
CREATE TABLE Inventory (
    InventoryId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ProductId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Products(ProductId) ON DELETE CASCADE,
    Quantity INT NOT NULL DEFAULT 0,
    ReservedQuantity INT DEFAULT 0,
    MinimumStockLevel INT DEFAULT 5,
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng đánh giá
CREATE TABLE Reviews (
    ReviewId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ProductId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Products(ProductId) ON DELETE CASCADE,
    UserId UNIQUEIDENTIFIER NOT NULL,
    Rating INT CHECK (Rating >= 1 AND Rating <= 5),
    Comment NVARCHAR(1000),
    IsVerified BIT DEFAULT 0,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- DỮ LIỆU MẪU CATALOG SERVICE
INSERT INTO Categories (CategoryId, CategoryName, Description, ImageUrl, DisplayOrder) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pizza', 'Pizza Ý thơm ngon', '/images/categories/pizza.jpg', 1),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Burgers', 'Burger phương Tây', '/images/categories/burgers.jpg', 2),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Món Việt', 'Ẩm thực Việt Nam', '/images/categories/vietnamese.jpg', 3),
('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Đồ uống', 'Nước giải khát', '/images/categories/drinks.jpg', 4);

-- Pizza
INSERT INTO Products (ProductId, CategoryId, ProductName, Description, Price, ImageUrl, PreparationTime, Calories) VALUES
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pizza Margherita', 'Pizza phô mai mozzarella thượng hạng', 12.99, '/images/products/margherita.jpg', 20, 850),
('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pizza Pepperoni', 'Pizza xúc xích pepperoni', 15.99, '/images/products/pepperoni.jpg', 25, 950),
('33333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pizza Hải Sản', 'Pizza hải sản tươi ngon', 18.99, '/images/products/seafood.jpg', 30, 800);

-- Burgers
INSERT INTO Products (ProductId, CategoryId, ProductName, Description, Price, ImageUrl, PreparationTime, Calories) VALUES
('44444444-4444-4444-4444-444444444444', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Burger Bò Phô Mai', 'Burger bò với phô mai tan chảy', 8.99, '/images/products/cheeseburger.jpg', 15, 650),
('55555555-5555-5555-5555-555555555555', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Burger Gà Giòn', 'Burger gà giòn sốt đặc biệt', 7.99, '/images/products/chicken-burger.jpg', 12, 550);

-- Món Việt
INSERT INTO Products (ProductId, CategoryId, ProductName, Description, Price, ImageUrl, PreparationTime, Calories) VALUES
('66666666-6666-6666-6666-666666666666', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Phở Bò', 'Phở bò truyền thống', 5.99, '/images/products/pho-bo.jpg', 10, 450),
('77777777-7777-7777-7777-777777777777', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Bánh Mì Thịt', 'Bánh mì Việt Nam', 3.99, '/images/products/banh-mi.jpg', 5, 350);

-- Đồ uống
INSERT INTO Products (ProductId, CategoryId, ProductName, Description, Price, ImageUrl, PreparationTime, Calories) VALUES
('88888888-8888-8888-8888-888888888888', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Coca Cola', 'Nước ngọt Coca Cola', 1.99, '/images/products/coca-cola.jpg', 1, 150),
('99999999-9999-9999-9999-999999999999', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Trà Đào', 'Trà đào cam sả', 2.99, '/images/products/peach-tea.jpg', 2, 120);

-- Tồn kho
INSERT INTO Inventory (ProductId, Quantity, MinimumStockLevel) 
SELECT ProductId, 50, 10 FROM Products;

-- Đánh giá
INSERT INTO Reviews (ProductId, UserId, Rating, Comment, IsVerified) VALUES
('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 5, 'Pizza ngon, phô mai tuyệt vời!', 1),
('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 4, 'Ngon nhưng hơi mặn', 1),
('66666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 5, 'Phở rất authentic!', 1);

-- =============================================
-- 4. ORDER SERVICE DATABASE
-- =============================================
USE OrderServiceDB;
GO

-- Bảng đơn hàng
CREATE TABLE Orders (
    OrderId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    OrderNumber NVARCHAR(50) UNIQUE NOT NULL,
    TotalAmount DECIMAL(10,2) NOT NULL,
    Status NVARCHAR(50) NOT NULL DEFAULT 'Pending' CHECK (Status IN ('Pending', 'Confirmed', 'Preparing', 'Ready', 'OutForDelivery', 'Delivered', 'Cancelled')),
    DeliveryAddress NVARCHAR(MAX) NOT NULL,
    CustomerNotes NVARCHAR(500),
    EstimatedDeliveryTime DATETIME2,
    ActualDeliveryTime DATETIME2,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng chi tiết đơn hàng
CREATE TABLE OrderItems (
    OrderItemId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    OrderId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Orders(OrderId) ON DELETE CASCADE,
    ProductId UNIQUEIDENTIFIER NOT NULL,
    ProductName NVARCHAR(255) NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL,
    TotalPrice DECIMAL(10,2) NOT NULL,
    SpecialInstructions NVARCHAR(500)
);

-- Bảng lịch sử trạng thái
CREATE TABLE OrderStatusHistory (
    HistoryId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    OrderId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Orders(OrderId) ON DELETE CASCADE,
    Status NVARCHAR(50) NOT NULL,
    StatusChangedAt DATETIME2 DEFAULT GETDATE(),
    Notes NVARCHAR(500)
);

-- Bảng giỏ hàng
CREATE TABLE Carts (
    CartId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER NOT NULL UNIQUE,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng item giỏ hàng
CREATE TABLE CartItems (
    CartItemId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    CartId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Carts(CartId) ON DELETE CASCADE,
    ProductId UNIQUEIDENTIFIER NOT NULL,
    Quantity INT NOT NULL DEFAULT 1,
    AddedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- DỮ LIỆU MẪU ORDER SERVICE
INSERT INTO Orders (OrderId, UserId, OrderNumber, TotalAmount, Status, DeliveryAddress, EstimatedDeliveryTime) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'ORD-001', 25.97, 'Delivered', '123 Đường Lê Lợi, Hồ Chí Minh', DATEADD(MINUTE, 45, GETDATE())),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 'ORD-002', 18.98, 'Preparing', '789 Tràng Tiền, Hà Nội', DATEADD(MINUTE, 40, GETDATE()));

-- Order items
INSERT INTO OrderItems (OrderId, ProductId, ProductName, Quantity, UnitPrice, TotalPrice) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Pizza Margherita', 1, 12.99, 12.99),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '88888888-8888-8888-8888-888888888888', 'Coca Cola', 2, 1.99, 3.98),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '66666666-6666-6666-6666-666666666666', 'Phở Bò', 1, 5.99, 5.99),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '44444444-4444-4444-4444-444444444444', 'Burger Bò Phô Mai', 2, 8.99, 17.98),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '99999999-9999-9999-9999-999999999999', 'Trà Đào', 1, 2.99, 2.99);

-- Lịch sử trạng thái
INSERT INTO OrderStatusHistory (OrderId, Status, Notes) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pending', 'Đơn hàng được tiếp nhận'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Confirmed', 'Thanh toán thành công'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Preparing', 'Đang chuẩn bị món'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'OutForDelivery', 'Đang giao hàng'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Delivered', 'Giao hàng thành công'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Pending', 'Đơn hàng được tiếp nhận'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Confirmed', 'Thanh toán thành công'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Preparing', 'Đang chuẩn bị món');

-- Giỏ hàng mẫu
INSERT INTO Carts (CartId, UserId) VALUES
('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222');

INSERT INTO CartItems (CartId, ProductId, Quantity) VALUES
('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', 1),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '88888888-8888-8888-8888-888888888888', 2);

-- =============================================
-- 5. PAYMENT SERVICE DATABASE
-- =============================================
USE PaymentServiceDB;
GO

-- Bảng thanh toán
CREATE TABLE Payments (
    PaymentId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    OrderId UNIQUEIDENTIFIER NOT NULL,
    UserId UNIQUEIDENTIFIER NOT NULL,
    Amount DECIMAL(10,2) NOT NULL,
    Currency NVARCHAR(3) DEFAULT 'VND',
    PaymentMethod NVARCHAR(50) NOT NULL CHECK (PaymentMethod IN ('CreditCard', 'DebitCard', 'PayPal', 'MoMo', 'Cash')),
    PaymentStatus NVARCHAR(50) NOT NULL CHECK (PaymentStatus IN ('Pending', 'Processing', 'Completed', 'Failed', 'Refunded')),
    PaymentGateway NVARCHAR(100),
    TransactionId NVARCHAR(255),
    GatewayResponse NVARCHAR(MAX),
    PaymentDate DATETIME2 DEFAULT GETDATE(),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng phương thức thanh toán
CREATE TABLE PaymentMethods (
    PaymentMethodId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    MethodType NVARCHAR(50) NOT NULL,
    Provider NVARCHAR(100),
    AccountNumber NVARCHAR(255),
    ExpiryDate NVARCHAR(10),
    IsDefault BIT DEFAULT 0,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng giao dịch
CREATE TABLE Transactions (
    TransactionId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    PaymentId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Payments(PaymentId) ON DELETE CASCADE,
    TransactionType NVARCHAR(50) NOT NULL CHECK (TransactionType IN ('Payment', 'Refund')),
    Amount DECIMAL(10,2) NOT NULL,
    Status NVARCHAR(50) NOT NULL,
    GatewayTransactionId NVARCHAR(255),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng hoàn tiền
CREATE TABLE Refunds (
    RefundId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    PaymentId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Payments(PaymentId),
    Amount DECIMAL(10,2) NOT NULL,
    Reason NVARCHAR(500),
    Status NVARCHAR(50) NOT NULL CHECK (Status IN ('Pending', 'Processing', 'Completed', 'Failed')),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- DỮ LIỆU MẪU PAYMENT SERVICE
INSERT INTO Payments (PaymentId, OrderId, UserId, Amount, PaymentMethod, PaymentStatus, TransactionId) VALUES
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 25.97, 'MoMo', 'Completed', 'MOMO_001'),
('22222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 18.98, 'CreditCard', 'Completed', 'CC_001');

INSERT INTO PaymentMethods (UserId, MethodType, Provider, IsDefault) VALUES
('22222222-2222-2222-2222-222222222222', 'MoMo', 'MoMo Wallet', 1),
('33333333-3333-3333-3333-333333333333', 'CreditCard', 'Visa', 1);

INSERT INTO Transactions (PaymentId, TransactionType, Amount, Status, GatewayTransactionId) VALUES
('11111111-1111-1111-1111-111111111111', 'Payment', 25.97, 'Completed', 'TXN_MOMO_001'),
('22222222-2222-2222-2222-222222222222', 'Payment', 18.98, 'Completed', 'TXN_CC_001');

-- =============================================
-- 6. NOTIFICATION SERVICE DATABASE
-- =============================================
USE NotificationServiceDB;
GO

-- Bảng thông báo
CREATE TABLE Notifications (
    NotificationId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    Title NVARCHAR(255) NOT NULL,
    Message NVARCHAR(1000) NOT NULL,
    Type NVARCHAR(50) NOT NULL CHECK (Type IN ('Email', 'SMS', 'Push', 'InApp')),
    Status NVARCHAR(50) NOT NULL CHECK (Status IN ('Pending', 'Sent', 'Failed', 'Read')),
    RelatedEntityType NVARCHAR(50),
    RelatedEntityId UNIQUEIDENTIFIER,
    SentAt DATETIME2,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng template
CREATE TABLE NotificationTemplates (
    TemplateId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    TemplateName NVARCHAR(100) NOT NULL,
    TemplateType NVARCHAR(50) NOT NULL CHECK (TemplateType IN ('Email', 'SMS', 'Push')),
    Subject NVARCHAR(255),
    Body NVARCHAR(MAX) NOT NULL,
    Variables NVARCHAR(MAX),
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);

-- Bảng tùy chọn
CREATE TABLE NotificationPreferences (
    PreferenceId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    EmailNotifications BIT DEFAULT 1,
    SMSNotifications BIT DEFAULT 0,
    PushNotifications BIT DEFAULT 1,
    OrderUpdates BIT DEFAULT 1,
    Promotions BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- DỮ LIỆU MẪU NOTIFICATION SERVICE
INSERT INTO NotificationTemplates (TemplateName, TemplateType, Subject, Body, Variables) VALUES
('Xác nhận đơn hàng', 'Email', 'Xác nhận đơn hàng - {{OrderNumber}}', 'Kính chào {{CustomerName}}, đơn hàng {{OrderNumber}} của bạn đã được xác nhận. Tổng tiền: {{TotalAmount}}', '["OrderNumber", "CustomerName", "TotalAmount"]'),
('Cập nhật trạng thái', 'SMS', NULL, 'Đơn hàng {{OrderNumber}} của bạn đã được cập nhật: {{Status}}', '["OrderNumber", "Status"]'),
('Khuyến mãi', 'Push', 'Ưu đãi đặc biệt!', 'Giảm 20% cho đơn hàng tiếp theo! Mã: WELCOME20', '[]');

INSERT INTO NotificationPreferences (UserId, EmailNotifications, SMSNotifications, PushNotifications) VALUES
('22222222-2222-2222-2222-222222222222', 1, 0, 1),
('33333333-3333-3333-3333-333333333333', 1, 1, 1);

INSERT INTO Notifications (UserId, Title, Message, Type, Status, RelatedEntityType, RelatedEntityId) VALUES
('22222222-2222-2222-2222-222222222222', 'Đơn hàng đã xác nhận', 'Đơn hàng ORD-001 của bạn đã được xác nhận', 'Email', 'Sent', 'Order', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
('33333333-3333-3333-3333-333333333333', 'Cập nhật đơn hàng', 'Đơn hàng ORD-002 đang được chuẩn bị', 'SMS', 'Sent', 'Order', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');

-- =============================================
-- 7. TẠO INDEX CHO HIỆU SUẤT
-- =============================================

-- UserServiceDB Indexes
USE UserServiceDB;
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE INDEX IX_UserRoles_UserId ON UserRoles(UserId);
CREATE INDEX IX_Addresses_UserId ON Addresses(UserId);

-- CatalogServiceDB Indexes
USE CatalogServiceDB;
CREATE INDEX IX_Products_CategoryId ON Products(CategoryId);
CREATE INDEX IX_Products_IsAvailable ON Products(IsAvailable);
CREATE INDEX IX_Reviews_ProductId ON Reviews(ProductId);
CREATE INDEX IX_Inventory_ProductId ON Inventory(ProductId);

-- OrderServiceDB Indexes
USE OrderServiceDB;
CREATE INDEX IX_Orders_UserId ON Orders(UserId);
CREATE INDEX IX_Orders_Status ON Orders(Status);
CREATE INDEX IX_OrderItems_OrderId ON OrderItems(OrderId);
CREATE INDEX IX_CartItems_CartId ON CartItems(CartId);

-- PaymentServiceDB Indexes
USE PaymentServiceDB;
CREATE INDEX IX_Payments_UserId ON Payments(UserId);
CREATE INDEX IX_Payments_OrderId ON Payments(OrderId);
CREATE INDEX IX_Payments_Status ON Payments(PaymentStatus);

-- NotificationServiceDB Indexes
USE NotificationServiceDB;
CREATE INDEX IX_Notifications_UserId ON Notifications(UserId);
CREATE INDEX IX_Notifications_Status ON Notifications(Status);

-- =============================================
-- 8. KIỂM TRA DỮ LIỆU
-- =============================================
PRINT '=== KIỂM TRA DỮ LIỆU ĐÃ TẠO ===';

USE UserServiceDB;
PRINT 'UserServiceDB: ' + CAST((SELECT COUNT(*) FROM Users) AS NVARCHAR) + ' users';

USE CatalogServiceDB;
PRINT 'CatalogServiceDB: ' + CAST((SELECT COUNT(*) FROM Products) AS NVARCHAR) + ' products';

USE OrderServiceDB;
PRINT 'OrderServiceDB: ' + CAST((SELECT COUNT(*) FROM Orders) AS NVARCHAR) + ' orders';

USE PaymentServiceDB;
PRINT 'PaymentServiceDB: ' + CAST((SELECT COUNT(*) FROM Payments) AS NVARCHAR) + ' payments';

USE NotificationServiceDB;
PRINT 'NotificationServiceDB: ' + CAST((SELECT COUNT(*) FROM Notifications) AS NVARCHAR) + ' notifications';

PRINT '=== HOÀN TẤT TẠO DATABASE VÀ DỮ LIỆU MẪU ===';