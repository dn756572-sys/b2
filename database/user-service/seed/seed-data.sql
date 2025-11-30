-- User Service: Seed Data
USE UserServiceDB;
GO

-- Clear existing data
DELETE FROM Addresses;
DELETE FROM UserProfiles;
DELETE FROM UserRoles;
DELETE FROM Users;
GO

-- Insert sample users
INSERT INTO Users (UserId, Email, PasswordHash, FirstName, LastName, PhoneNumber, IsEmailVerified) VALUES
('11111111-1111-1111-1111-111111111111', 'admin@foodapp.com', '$2a$12$LQv3c1yqBNWR2WR4gRcZVuwNDr2a7pdZ5yMOLb5AtZ8RqRkQbWJJu', 'Admin', 'System', '0901234567', 1),
('22222222-2222-2222-2222-222222222222', 'customer1@gmail.com', '$2a$12$LQv3c1yqBNWR2WR4gRcZVuwNDr2a7pdZ5yMOLb5AtZ8RqRkQbWJJu', 'John', 'Doe', '0912345678', 1),
('33333333-3333-3333-3333-333333333333', 'customer2@gmail.com', '$2a$12$LQv3c1yqBNWR2WR4gRcZVuwNDr2a7pdZ5yMOLb5AtZ8RqRkQbWJJu', 'Jane', 'Smith', '0923456789', 1),
('44444444-4444-4444-4444-444444444444', 'manager@foodapp.com', '$2a$12$LQv3c1yqBNWR2WR4gRcZVuwNDr2a7pdZ5yMOLb5AtZ8RqRkQbWJJu', 'Manager', 'User', '0934567890', 1);
GO

-- Insert roles
INSERT INTO UserRoles (UserId, RoleName) VALUES
('11111111-1111-1111-1111-111111111111', 'Admin'),
('22222222-2222-2222-2222-222222222222', 'Customer'),
('33333333-3333-3333-3333-333333333333', 'Customer'),
('44444444-4444-4444-4444-444444444444', 'Manager');
GO

-- Insert profiles
INSERT INTO UserProfiles (UserId, DateOfBirth, AvatarUrl, Preferences) VALUES
('22222222-2222-2222-2222-222222222222', '1990-01-15', '/avatars/john.jpg', '{"notifications": true, "newsletter": true}'),
('33333333-3333-3333-3333-333333333333', '1985-05-20', '/avatars/jane.jpg', '{"notifications": false, "newsletter": true}'),
('44444444-4444-4444-4444-444444444444', '1988-08-12', '/avatars/manager.jpg', '{"notifications": true, "newsletter": false}');
GO

-- Insert addresses
INSERT INTO Addresses (UserId, AddressLine1, AddressLine2, City, State, ZipCode, IsDefault) VALUES
('22222222-2222-2222-2222-222222222222', '123 Đường Lê Lợi', 'Phường Bến Nghé', 'Hồ Chí Minh', 'HCMC', '700000', 1),
('22222222-2222-2222-2222-222222222222', '456 Nguyễn Huệ', 'Phường Bến Thành', 'Hồ Chí Minh', 'HCMC', '700001', 0),
('33333333-3333-3333-3333-333333333333', '789 Tràng Tiền', 'Phường Tràng Tiền', 'Hà Nội', 'HN', '100000', 1),
('44444444-4444-4444-4444-444444444444', '321 Hai Bà Trưng', 'Phường Đa Kao', 'Hồ Chí Minh', 'HCMC', '700002', 1);
GO

PRINT 'User service seed data inserted successfully';