const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const notificationRoutes = require('./interfaces/routes/notification-routes');
const templateRoutes = require('./interfaces/routes/template-routes');

// Simple error handler middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};

// Simple request logger middleware
const requestLogger = (req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
};

class NotificationApp {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3006;
    
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  initializeMiddlewares() {
    this.app.use(helmet());
    this.app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
      credentials: true
    }));
    this.app.use(morgan('combined'));
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));
    this.app.use(requestLogger);
  }

  initializeRoutes() {
    // Try to load routes with error handling
    try {
      this.app.use('/api/notifications', notificationRoutes);
      console.log('✅ Notification routes loaded');
    } catch (error) {
      console.warn('⚠️ Notification routes not available, using fallback:', error.message);
      this.app.use('/api/notifications', (req, res) => {
        res.status(200).json({
          success: true,
          message: 'Notification service is running',
          service: 'notification-service'
        });
      });
    }

    try {
      this.app.use('/api/templates', templateRoutes);
      console.log('✅ Template routes loaded');
    } catch (error) {
      console.warn('⚠️ Template routes not available, using fallback:', error.message);
      this.app.use('/api/templates', (req, res) => {
        res.status(200).json({
          success: true,
          message: 'Template service is running',
          service: 'template-service'
        });
      });
    }
    
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        status: 'OK',
        service: 'notification-service',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
      });
    });

    // Root endpoint
    this.app.get('/', (req, res) => {
      res.json({
        service: 'notification-service',
        version: '1.0.0',
        status: 'running',
        description: 'Notification Service for Food Ordering System',
        timestamp: new Date().toISOString()
      });
    });
  }

  initializeErrorHandling() {
    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({
        success: false,
        error: {
          message: 'Route not found',
          path: req.url,
          method: req.method
        }
      });
    });

    // Global error handler
    this.app.use(errorHandler);
  }

  start() {
    this.server = this.app.listen(this.port, () => {
      console.log(`🚀 Notification Service running on port ${this.port}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`⏰ Started at: ${new Date().toISOString()}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', this.gracefulShutdown.bind(this));
    process.on('SIGINT', this.gracefulShutdown.bind(this));

    return this.server;
  }

  async gracefulShutdown() {
    console.log('🛑 Notification Service shutting down gracefully...');
    
    if (this.server) {
      this.server.close(() => {
        console.log('✅ HTTP server closed');
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        console.error('❌ Forcing shutdown after timeout');
        process.exit(1);
      }, 10000);
    } else {
      process.exit(0);
    }
  }
}

// Start the application
if (require.main === module) {
  const app = new NotificationApp();
  app.start();
}

module.exports = NotificationApp;
