-- Payment Service: Create Transactions Table
USE PaymentServiceDB;
GO

-- Bảng giao dịch
CREATE TABLE Transactions (
    TransactionId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    PaymentId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Payments(PaymentId) ON DELETE CASCADE,
    TransactionType NVARCHAR(50) NOT NULL 
        CHECK (TransactionType IN ('Payment', 'Refund')),
    Amount DECIMAL(10,2) NOT NULL,
    Status NVARCHAR(50) NOT NULL,
    GatewayTransactionId NVARCHAR(255),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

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
GO

-- Indexes
CREATE INDEX IX_Transactions_PaymentId ON Transactions(PaymentId);
CREATE INDEX IX_Transactions_GatewayTransactionId ON Transactions(GatewayTransactionId);
CREATE INDEX IX_PaymentMethods_UserId ON PaymentMethods(UserId);
CREATE INDEX IX_PaymentMethods_IsDefault ON PaymentMethods(IsDefault);
GO

PRINT 'Transactions and PaymentMethods tables created successfully';