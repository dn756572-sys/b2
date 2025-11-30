-- Catalog Service: Seed Data
USE CatalogServiceDB;
GO

-- Clear existing data
DELETE FROM Inventory;
DELETE FROM Reviews;
DELETE FROM Products;
DELETE FROM Categories;
GO

-- Insert categories
INSERT INTO Categories (CategoryId, CategoryName, Description, ImageUrl, DisplayOrder) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pizza', 'Pizza Ý thơm ngon với nhiều loại topping', '/images/categories/pizza.jpg', 1),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Burgers', 'Burger phương Tây với thịt bò xay tươi', '/images/categories/burgers.jpg', 2),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Món Việt', 'Ẩm thực Việt Nam truyền thống', '/images/categories/vietnamese.jpg', 3),
('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Đồ uống', 'Nước giải khát và đồ uống đa dạng', '/images/categories/drinks.jpg', 4),
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Món tráng miệng', 'Các món tráng miệng hấp dẫn', '/images/categories/desserts.jpg', 5);
GO

-- Insert products - Pizza
INSERT INTO Products (ProductId, CategoryId, ProductName, Description, Price, ImageUrl, PreparationTime, Calories, Ingredients) VALUES
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pizza Margherita', 'Pizza phô mai mozzarella thượng hạng với sốt cà chua và lá basil tươi', 12.99, '/images/products/margherita.jpg', 20, 850, '["Bột mì", "Mozzarella", "Sốt cà chua", "Basil tươi", "Dầu olive"]'),
('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pizza Pepperoni', 'Pizza xúc xích pepperoni với phô mai và sốt đặc biệt', 15.99, '/images/products/pepperoni.jpg', 25, 950, '["Bột mì", "Pepperoni", "Mozzarella", "Sốt cà chua", "Ớt xanh"]'),
('33333333-3333-3333-3333-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pizza Hải Sản', 'Pizza hải sản tươi ngon với tôm, mực và nghêu', 18.99, '/images/products/seafood.jpg', 30, 800, '["Bột mì", "Tôm", "Mực", "Nghêu", "Sốt white sauce"]');
GO

-- Insert products - Burgers
INSERT INTO Products (ProductId, CategoryId, ProductName, Description, Price, ImageUrl, PreparationTime, Calories, Ingredients) VALUES
('44444444-4444-4444-4444-444444444444', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Burger Bò Phô Mai', 'Burger bò với phô mai tan chảy, rau sống và sốt đặc biệt', 8.99, '/images/products/cheeseburger.jpg', 15, 650, '["Bánh burger", "Thịt bò xay", "Phô mai", "Rau diếp", "Cà chua"]'),
('55555555-5555-5555-5555-555555555555', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Burger Gà Giòn', 'Burger gà giòn sốt đặc biệt với rau sống tươi ngon', 7.99, '/images/products/chicken-burger.jpg', 12, 550, '["Bánh burger", "Gà giòn", "Sốt mayonnaise", "Rau diếp", "Dưa chuột"]');
GO

-- Insert products - Món Việt
INSERT INTO Products (ProductId, CategoryId, ProductName, Description, Price, ImageUrl, PreparationTime, Calories, Ingredients) VALUES
('66666666-6666-6666-6666-666666666666', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Phở Bò', 'Phở bò truyền thống với nước dùng thơm ngon, bánh phở mềm', 5.99, '/images/products/pho-bo.jpg', 10, 450, '["Bánh phở", "Thịt bò", "Hành tây", "Gừng", "Quế", "Hồi"]'),
('77777777-7777-7777-7777-777777777777', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Bánh Mì Thịt', 'Bánh mì Việt Nam với patê, thịt nguội và rau sống', 3.99, '/images/products/banh-mi.jpg', 5, 350, '["Bánh mì", "Patê", "Thịt nguội", "Rau sống", "Đồ chua"]');
GO

-- Insert products - Đồ uống
INSERT INTO Products (ProductId, CategoryId, ProductName, Description, Price, ImageUrl, PreparationTime, Calories) VALUES
('88888888-8888-8888-8888-888888888888', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Coca Cola', 'Nước ngọt Coca Cola lon 330ml', 1.99, '/images/products/coca-cola.jpg', 1, 150),
('99999999-9999-9999-9999-999999999999', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Trà Đào', 'Trà đào cam sả thơm ngon', 2.99, '/images/products/peach-tea.jpg', 2, 120),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Cà Phê Sữa Đá', 'Cà phê phin truyền thống Việt Nam', 2.49, '/images/products/ca-phe-sua-da.jpg', 3, 80);
GO

-- Insert inventory
INSERT INTO Inventory (ProductId, Quantity, MinimumStockLevel) 
SELECT ProductId, 50, 10 FROM Products;
GO

-- Insert reviews
INSERT INTO Reviews (ProductId, UserId, Rating, Comment, IsVerified) VALUES
('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 5, 'Pizza ngon, phô mai tuyệt vời!', 1),
('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 4, 'Ngon nhưng hơi mặn', 1),
('66666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 5, 'Phở rất authentic! Nước dùng ngon', 1),
('44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', 4, 'Burger ngon, thịt bò juicy', 1);
GO

PRINT 'Catalog service seed data inserted successfully';