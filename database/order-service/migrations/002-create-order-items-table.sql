-- Order Service: Create Order Items Table
USE OrderServiceDB;
GO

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
GO

-- Bảng lịch sử trạng thái
CREATE TABLE OrderStatusHistory (
    HistoryId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    OrderId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Orders(OrderId) ON DELETE CASCADE,
    Status NVARCHAR(50) NOT NULL,
    StatusChangedAt DATETIME2 DEFAULT GETDATE(),
    Notes NVARCHAR(500)
);
GO

-- Indexes
CREATE INDEX IX_OrderItems_OrderId ON OrderItems(OrderId);
CREATE INDEX IX_OrderItems_ProductId ON OrderItems(ProductId);
CREATE INDEX IX_OrderStatusHistory_OrderId ON OrderStatusHistory(OrderId);
CREATE INDEX IX_OrderStatusHistory_StatusChangedAt ON OrderStatusHistory(StatusChangedAt);
GO

PRINT 'OrderItems and OrderStatusHistory tables created successfully';