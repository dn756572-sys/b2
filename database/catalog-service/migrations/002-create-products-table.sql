-- Catalog Service: Create Products Table
USE CatalogServiceDB;
GO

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
GO

-- Bảng đánh giá
CREATE TABLE Reviews (
    ReviewId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ProductId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Products(ProductId) ON DELETE CASCADE,
    UserId UNIQUEIDENTIFIER NOT NULL,
    Rating INT NOT NULL CHECK (Rating >= 1 AND Rating <= 5),
    Comment NVARCHAR(1000),
    IsVerified BIT DEFAULT 0,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Indexes
CREATE INDEX IX_Products_CategoryId ON Products(CategoryId);
CREATE INDEX IX_Products_IsAvailable ON Products(IsAvailable);
CREATE INDEX IX_Products_Price ON Products(Price);
CREATE INDEX IX_Reviews_ProductId ON Reviews(ProductId);
CREATE INDEX IX_Reviews_UserId ON Reviews(UserId);
GO

PRINT 'Products and Reviews tables created successfully';