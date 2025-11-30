const sql = require('mssql');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/database.log' })
  ]
});

const dbConfig = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'NotificationServiceDB',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '123456',
  port: parseInt(process.env.DB_PORT) || 1433,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: true,
    enableArithAbort: true,
    connectTimeout: 30000,
    requestTimeout: 30000
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let pool;

class SQLServerClient {
  static async initialize() {
    try {
      logger.info('Initializing SQL Server connection...');
      
      pool = await sql.connect(dbConfig);
      
      // Test connection
      await pool.request().query('SELECT 1 as test');
      
      logger.info('✅ SQL Server connected successfully');
      
      // Initialize tables
      await this.initializeTables();
      
      return pool;
    } catch (error) {
      logger.error('❌ SQL Server connection failed:', error);
      throw error;
    }
  }

  static async initializeTables() {
    try {
      const NotificationModel = require('../models/notification-model');
      const TemplateModel = require('../models/template-model');
      
      await NotificationModel.createTable();
      await TemplateModel.createTable();
      
      logger.info('✅ Database tables initialized successfully');
    } catch (error) {
      logger.error('❌ Database table initialization failed:', error);
      throw error;
    }
  }

  static async query(query, params = {}) {
    if (!pool) {
      throw new Error('Database not initialized. Call initialize() first.');
    }

    try {
      const request = pool.request();
      
      // Add parameters to request
      Object.keys(params).forEach(key => {
        request.input(key, params[key]);
      });
      
      const result = await request.query(query);
      return result;
    } catch (error) {
      logger.error('Database query error:', {
        query: query.substring(0, 200) + '...',
        params: Object.keys(params),
        error: error.message
      });
      throw error;
    }
  }

  static async transaction(callback) {
    if (!pool) {
      throw new Error('Database not initialized. Call initialize() first.');
    }

    const transaction = new sql.Transaction(pool);
    
    try {
      await transaction.begin();
      const result = await callback(transaction);
      await transaction.commit();
      return result;
    } catch (error) {
      await transaction.rollback();
      logger.error('Transaction failed:', error);
      throw error;
    }
  }

  static async close() {
    if (pool) {
      await pool.close();
      logger.info('Database connection closed');
    }
  }

  static getPool() {
    return pool;
  }

  static getConfig() {
    return dbConfig;
  }

  static async healthCheck() {
    try {
      const result = await this.query('SELECT 1 as health_check');
      return {
        status: 'healthy',
        database: 'connected',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        database: 'disconnected',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

module.exports = SQLServerClient;