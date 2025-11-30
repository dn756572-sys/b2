-- User Service: Stored Procedures
USE UserServiceDB;
GO

-- SP: Get User by Email with Roles
CREATE OR ALTER PROCEDURE sp_GetUserByEmail
    @Email NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        u.UserId,
        u.Email,
        u.FirstName,
        u.LastName,
        u.PhoneNumber,
        u.IsActive,
        u.IsEmailVerified,
        u.CreatedAt,
        u.UpdatedAt,
        STRING_AGG(r.RoleName, ',') AS Roles,
        p.DateOfBirth,
        p.AvatarUrl,
        p.Preferences
    FROM Users u
    LEFT JOIN UserRoles r ON u.UserId = r.UserId
    LEFT JOIN UserProfiles p ON u.UserId = p.UserId
    WHERE u.Email = @Email
    GROUP BY 
        u.UserId, u.Email, u.FirstName, u.LastName, u.PhoneNumber,
        u.IsActive, u.IsEmailVerified, u.CreatedAt, u.UpdatedAt,
        p.DateOfBirth, p.AvatarUrl, p.Preferences;
END
GO

-- SP: Create New User with Profile
CREATE OR ALTER PROCEDURE sp_CreateUser
    @Email NVARCHAR(255),
    @PasswordHash NVARCHAR(255),
    @FirstName NVARCHAR(100),
    @LastName NVARCHAR(100),
    @PhoneNumber NVARCHAR(20) = NULL,
    @RoleName NVARCHAR(50) = 'Customer'
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @NewUserId UNIQUEIDENTIFIER = NEWID();
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Insert user
        INSERT INTO Users (UserId, Email, PasswordHash, FirstName, LastName, PhoneNumber)
        VALUES (@NewUserId, @Email, @PasswordHash, @FirstName, @LastName, @PhoneNumber);
        
        -- Insert role
        INSERT INTO UserRoles (UserId, RoleName)
        VALUES (@NewUserId, @RoleName);
        
        -- Insert default profile
        INSERT INTO UserProfiles (UserId)
        VALUES (@NewUserId);
        
        COMMIT TRANSACTION;
        
        -- Return created user
        SELECT @NewUserId AS UserId;
        
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- SP: Update User Profile
CREATE OR ALTER PROCEDURE sp_UpdateUserProfile
    @UserId UNIQUEIDENTIFIER,
    @FirstName NVARCHAR(100) = NULL,
    @LastName NVARCHAR(100) = NULL,
    @PhoneNumber NVARCHAR(20) = NULL,
    @DateOfBirth DATE = NULL,
    @AvatarUrl NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Update Users table
        UPDATE Users 
        SET 
            FirstName = ISNULL(@FirstName, FirstName),
            LastName = ISNULL(@LastName, LastName),
            PhoneNumber = ISNULL(@PhoneNumber, PhoneNumber),
            UpdatedAt = GETDATE()
        WHERE UserId = @UserId;
        
        -- Update UserProfiles table
        UPDATE UserProfiles
        SET
            DateOfBirth = ISNULL(@DateOfBirth, DateOfBirth),
            AvatarUrl = ISNULL(@AvatarUrl, AvatarUrl),
            UpdatedAt = GETDATE()
        WHERE UserId = @UserId;
        
        COMMIT TRANSACTION;
        
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

PRINT 'User service stored procedures created successfully';