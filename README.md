# Food Ordering SOA System

A microservices-based food ordering system built with Node.js and SQL Server.

## Architecture

- **API Gateway**: Single entry point for all client requests
- **Service Discovery**: Manages service registration and discovery
- **User Service**: Handles user authentication and profiles
- **Catalog Service**: Manages products and categories
- **Order Service**: Processes orders and shopping carts
- **Payment Service**: Handles payment processing
- **Notification Service**: Sends emails and notifications

## Quick Start

1. **Prerequisites**
   - Node.js 16+
   - Docker & Docker Compose
   - SQL Server (via Docker)

2. **Setup**
   ```bash
   # Clone the repository
   git clone <repository-url>
   cd food-ordering-soa-backend

   # Copy environment file
   cp .env.example .env

   # Start the system
   ./scripts/start-dev.sh