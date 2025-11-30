# Database Design - Food Ordering SOA System

## Overview
This document describes the database design for the SOA Food Ordering System, following the Database-per-Service pattern.

## Database Schema Overview

### UserServiceDB
**Purpose**: User management and authentication

#### Tables:
- `Users` - User accounts and basic information
- `UserProfiles` - Extended user profile data
- `Addresses` - User delivery addresses
- `UserRoles` - Role-based access control

#### Key Relationships:
- One User → Many Addresses
- One User → One Profile
- One User → Many Roles

### CatalogServiceDB
**Purpose**: Product catalog and inventory management

#### Tables:
- `Categories` - Product categories and hierarchy
- `Products` - Product information and pricing
- `Inventory` - Stock levels and availability
- `Reviews` - Product reviews and ratings

#### Key Relationships:
- One Category → Many Products
- One Product → One Inventory
- One Product → Many Reviews

### OrderServiceDB
**Purpose**: Order processing and management

#### Tables:
- `Orders` - Order headers and status
- `OrderItems` - Order line items
- `OrderStatusHistory` - Order status timeline
- `Carts` - Shopping cart data
- `CartItems` - Cart line items

#### Key Relationships:
- One Order → Many OrderItems
- One Order → Many StatusHistory entries
- One User → One Cart
- One Cart → Many CartItems

### PaymentServiceDB
**Purpose**: Payment processing and transactions

#### Tables:
- `Payments` - Payment records
- `PaymentMethods` - User payment methods
- `Transactions` - Transaction history
- `Refunds` - Refund records

#### Key Relationships:
- One Payment → Many Transactions
- One User → Many PaymentMethods
- One Payment → Many Refunds

### NotificationServiceDB
**Purpose**: Notification management and delivery

#### Tables:
- `Notifications` - Notification records
- `NotificationTemplates` - Reusable templates
- `NotificationPreferences` - User preferences

#### Key Relationships:
- One User → Many Notifications
- One User → One Preference set

## Indexing Strategy

### UserServiceDB Indexes
```sql
-- Users table
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE INDEX IX_Users_IsActive ON Users(IsActive);

-- Addresses table  
CREATE INDEX IX_Addresses_UserId ON Addresses(UserId);
CREATE INDEX IX_Addresses_IsDefault ON Addresses(IsDefault);