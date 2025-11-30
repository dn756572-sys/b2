-- Script kiểm tra kết nối database không ảnh hưởng đến dữ liệu
SET NOCOUNT ON;

DECLARE @DatabaseInfo TABLE (
    DatabaseName NVARCHAR(128),
    Status NVARCHAR(20),
    UserAccess NVARCHAR(20),
    RecoveryModel NVARCHAR(20),
    LastBackup DATETIME
);

INSERT INTO @DatabaseInfo (DatabaseName, Status, UserAccess, RecoveryModel, LastBackup)
SELECT 
    name,
    state_desc,
    user_access_desc,
    recovery_model_desc,
    NULL
FROM sys.databases 
WHERE name IN ('UserServiceDB', 'CatalogServiceDB', 'OrderServiceDB', 'PaymentServiceDB', 'NotificationServiceDB');

-- Kiểm tra kết nối cơ bản đến từng database
DECLARE @dbName NVARCHAR(128);
DECLARE @sql NVARCHAR(MAX);
DECLARE db_cursor CURSOR FOR 
SELECT DatabaseName FROM @DatabaseInfo;

OPEN db_cursor;
FETCH NEXT FROM db_cursor INTO @dbName;

WHILE @@FETCH_STATUS = 0
BEGIN
    SET @sql = N'
    USE [' + @dbName + '];
    IF OBJECT_ID(''sys.tables'') IS NOT NULL
    BEGIN
        SELECT TOP 1 1 as ConnectionTest FROM sys.tables;
    END';

    BEGIN TRY
        EXEC sp_executesql @sql;
        UPDATE @DatabaseInfo SET Status = 'Connected' WHERE DatabaseName = @dbName;
    END TRY
    BEGIN CATCH
        UPDATE @DatabaseInfo SET Status = 'Connection Failed' WHERE DatabaseName = @dbName;
    END CATCH

    FETCH NEXT FROM db_cursor INTO @dbName;
END;

CLOSE db_cursor;
DEALLOCATE db_cursor;

-- Trả về kết quả
SELECT 
    DatabaseName as [Database],
    Status as [Connection Status],
    UserAccess as [Access Mode],
    RecoveryModel as [Recovery Model]
FROM @DatabaseInfo;