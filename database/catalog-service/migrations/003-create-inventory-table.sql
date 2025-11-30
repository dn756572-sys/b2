-- Catalog Service: Create Inventory Table
USE CatalogServiceDB;
GO

-- Bảng tồn kho
CREATE TABLE Inventory (
    InventoryId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    ProductId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Products(ProductId) ON DELETE CASCADE UNIQUE,
    Quantity INT NOT NULL DEFAULT 0,
    ReservedQuantity INT DEFAULT 0,
    MinimumStockLevel INT DEFAULT 5,
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Index
CREATE INDEX IX_Inventory_ProductId ON Inventory(ProductId);
GO

-- Trigger để tự động tạo inventory record khi có product mới
CREATE OR ALTER TRIGGER trg_CreateInventoryOnProductInsert
ON Products
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    
    INSERT INTO Inventory (ProductId, Quantity, MinimumStockLevel)
    SELECT ProductId, 0, 5 FROM inserted;
END
GO

PRINT 'Inventory table created successfully';