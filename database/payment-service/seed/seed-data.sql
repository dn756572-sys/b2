-- Payment Service: Seed Data
USE PaymentServiceDB;
GO

-- Clear existing data
DELETE FROM Refunds;
DELETE FROM Transactions;
DELETE FROM PaymentMethods;
DELETE FROM Payments;
GO

-- Insert sample payments
INSERT INTO Payments (PaymentId, OrderId, UserId, Amount, PaymentMethod, PaymentStatus, PaymentGateway, TransactionId) VALUES
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 25.97, 'MoMo', 'Completed', 'MoMo Gateway', 'MOMO_001_2024'),
('22222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 18.98, 'CreditCard', 'Completed', 'Stripe', 'STRIPE_001_2024'),
('33333333-3333-3333-3333-333333333333', 'cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', 32.95, 'PayPal', 'Processing', 'PayPal', 'PAYPAL_001_2024');
GO

-- Insert payment methods
INSERT INTO PaymentMethods (UserId, MethodType, Provider, AccountNumber, IsDefault) VALUES
('22222222-2222-2222-2222-222222222222', 'MoMo', 'MoMo Wallet', '0987****1234', 1),
('22222222-2222-2222-2222-222222222222', 'CreditCard', 'Visa', '4111****1111', 0),
('33333333-3333-3333-3333-333333333333', 'CreditCard', 'MasterCard', '5500****0001', 1),
('44444444-4444-4444-4444-444444444444', 'PayPal', 'PayPal', 'user_paypal@example.com', 1);
GO

-- Insert transactions
INSERT INTO Transactions (PaymentId, TransactionType, Amount, Status, GatewayTransactionId) VALUES
('11111111-1111-1111-1111-111111111111', 'Payment', 25.97, 'Completed', 'TXN_MOMO_001_2024'),
('22222222-2222-2222-2222-222222222222', 'Payment', 18.98, 'Completed', 'TXN_STRIPE_001_2024'),
('33333333-3333-3333-3333-333333333333', 'Payment', 32.95, 'Processing', 'TXN_PAYPAL_001_2024');
GO

-- Insert sample refund
INSERT INTO Refunds (PaymentId, Amount, Reason, Status, RefundReference) VALUES
('11111111-1111-1111-1111-111111111111', 12.99, 'Sản phẩm không đúng mô tả', 'Completed', 'REF_MOMO_001_2024');
GO

PRINT 'Payment service seed data inserted successfully';