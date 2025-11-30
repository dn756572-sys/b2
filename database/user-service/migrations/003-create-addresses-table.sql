-- User Service: Create Addresses Table
USE UserServiceDB;
GO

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

-- Index
CREATE INDEX IX_Addresses_UserId ON Addresses(UserId);
CREATE INDEX IX_Addresses_IsDefault ON Addresses(IsDefault);
GO

PRINT 'Addresses table created successfully';