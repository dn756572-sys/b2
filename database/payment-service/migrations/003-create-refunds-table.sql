-- Payment Service: Create Refunds Table
USE PaymentServiceDB;
GO

-- Bảng hoàn tiền
CREATE TABLE Refunds (
    RefundId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    PaymentId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Payments(PaymentId),
    Amount DECIMAL(10,2) NOT NULL,
    Reason NVARCHAR(500),
    Status NVARCHAR(50) NOT NULL 
        CHECK (Status IN ('Pending', 'Processing', 'Completed', 'Failed')),
    RefundReference NVARCHAR(255),
    ProcessedAt DATETIME2,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Index
CREATE INDEX IX_Refunds_PaymentId ON Refunds(PaymentId);
CREATE INDEX IX_Refunds_Status ON Refunds(Status);
GO

PRINT 'Refunds table created successfully';