-- Notification Service: Create Notifications Table
USE NotificationServiceDB;
GO

-- Bảng thông báo
CREATE TABLE Notifications (
    NotificationId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    Title NVARCHAR(255) NOT NULL,
    Message NVARCHAR(1000) NOT NULL,
    Type NVARCHAR(50) NOT NULL 
        CHECK (Type IN ('Email', 'SMS', 'Push', 'InApp')),
    Status NVARCHAR(50) NOT NULL 
        CHECK (Status IN ('Pending', 'Sent', 'Failed', 'Read')),
    RelatedEntityType NVARCHAR(50),
    RelatedEntityId UNIQUEIDENTIFIER,
    SentAt DATETIME2,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Bảng tùy chọn thông báo
CREATE TABLE NotificationPreferences (
    PreferenceId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER NOT NULL UNIQUE,
    EmailNotifications BIT DEFAULT 1,
    SMSNotifications BIT DEFAULT 0,
    PushNotifications BIT DEFAULT 1,
    OrderUpdates BIT DEFAULT 1,
    Promotions BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Indexes
CREATE INDEX IX_Notifications_UserId ON Notifications(UserId);
CREATE INDEX IX_Notifications_Status ON Notifications(Status);
CREATE INDEX IX_Notifications_CreatedAt ON Notifications(CreatedAt);
CREATE INDEX IX_NotificationPreferences_UserId ON NotificationPreferences(UserId);
GO

PRINT 'Notifications and NotificationPreferences tables created successfully';