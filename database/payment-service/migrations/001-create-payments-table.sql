-- Payment Service: Create Payments Table
USE PaymentServiceDB;
GO

-- Bảng thanh toán
CREATE TABLE Payments (
    PaymentId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    OrderId UNIQUEIDENTIFIER NOT NULL,
    UserId UNIQUEIDENTIFIER NOT NULL,
    Amount DECIMAL(10,2) NOT NULL,
    Currency NVARCHAR(3) DEFAULT 'VND',
    PaymentMethod NVARCHAR(50) NOT NULL 
        CHECK (PaymentMethod IN ('CreditCard', 'DebitCard', 'PayPal', 'MoMo', 'Cash')),
    PaymentStatus NVARCHAR(50) NOT NULL 
        CHECK (PaymentStatus IN ('Pending', 'Processing', 'Completed', 'Failed', 'Refunded')),
    PaymentGateway NVARCHAR(100),
    TransactionId NVARCHAR(255),
    GatewayResponse NVARCHAR(MAX),
    PaymentDate DATETIME2 DEFAULT GETDATE(),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Indexes
CREATE INDEX IX_Payments_UserId ON Payments(UserId);
CREATE INDEX IX_Payments_OrderId ON Payments(OrderId);
CREATE INDEX IX_Payments_PaymentStatus ON Payments(PaymentStatus);
CREATE INDEX IX_Payments_TransactionId ON Payments(TransactionId);
GO

PRINT 'Payments table created successfully';