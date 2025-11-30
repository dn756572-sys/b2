-- User Service: Create Profiles Table
USE UserServiceDB;
GO

-- Bảng profile người dùng
CREATE TABLE UserProfiles (
    ProfileId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Users(UserId) ON DELETE CASCADE,
    DateOfBirth DATE,
    AvatarUrl NVARCHAR(500),
    Preferences NVARCHAR(MAX),
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Bảng phân quyền
CREATE TABLE UserRoles (
    RoleId UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Users(UserId) ON DELETE CASCADE,
    RoleName NVARCHAR(50) NOT NULL CHECK (RoleName IN ('Customer', 'Admin', 'Manager')),
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Indexes
CREATE INDEX IX_UserProfiles_UserId ON UserProfiles(UserId);
CREATE INDEX IX_UserRoles_UserId ON UserRoles(UserId);
CREATE INDEX IX_UserRoles_RoleName ON UserRoles(RoleName);
GO

PRINT 'UserProfiles and UserRoles tables created successfully';