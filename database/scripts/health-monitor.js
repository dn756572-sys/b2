#!/usr/bin/env node

const fetch = require('node-fetch');
const sql = require('mssql');

class HealthMonitor {
  constructor() {
    this.config = {
      apiGateway: 'http://localhost:3001',
      databases: {
        user: { server: 'localhost', database: 'UserServiceDB', user: 'sa', password: '123456' },
        catalog: { server: 'localhost', database: 'CatalogServiceDB', user: 'sa', password: '123456' },
        order: { server: 'localhost', database: 'OrderServiceDB', user: 'sa', password: '123456' },
        payment: { server: 'localhost', database: 'PaymentServiceDB', user: 'sa', password: '123456' },
        notification: { server: 'localhost', database: 'NotificationServiceDB', user: 'sa', password: '123456' }
      }
    };
  }

  async checkService(serviceName, endpoint) {
    try {
      const startTime = Date.now();
      const response = await fetch(endpoint, {
        timeout: 10000,
        headers: { 'X-Health-Check': 'true' }
      });
      const responseTime = Date.now() - startTime;

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const data = await response.json();
      return {
        status: 'healthy',
        responseTime,
        data
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message
      };
    }
  }

  async checkDatabase(dbConfig) {
    try {
      const startTime = Date.now();
      const pool = await sql.connect(dbConfig);
      const result = await pool.request().query('SELECT 1 as health_check');
      await pool.close();
      const responseTime = Date.now() - startTime;

      return {
        status: 'healthy',
        responseTime,
        details: {
          server: dbConfig.server,
          database: dbConfig.database
        }
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        details: {
          server: dbConfig.server,
          database: dbConfig.database
        }
      };
    }
  }

  async runComprehensiveCheck() {
    console.log('🔍 Bắt đầu kiểm tra toàn diện hệ thống...\n');

    const results = {
      timestamp: new Date().toISOString(),
      services: {},
      databases: {}
    };

    // Kiểm tra services
    const services = {
      gateway: `${this.config.apiGateway}/health`,
      user: `${this.config.apiGateway}/health/user`,
      catalog: `${this.config.apiGateway}/health/catalog`,
      order: `${this.config.apiGateway}/health/order`,
      payment: `${this.config.apiGateway}/health/payment`,
      notification: `${this.config.apiGateway}/health/notification`
    };

    for (const [service, endpoint] of Object.entries(services)) {
      console.log(`📡 Đang kiểm tra ${service} service...`);
      results.services[service] = await this.checkService(service, endpoint);
      await this.delay(200); // Tránh gửi request liên tục
    }

    // Kiểm tra databases
    for (const [dbName, dbConfig] of Object.entries(this.config.databases)) {
      console.log(`🗄️  Đang kiểm tra ${dbName} database...`);
      results.databases[dbName] = await this.checkDatabase(dbConfig);
      await this.delay(200);
    }

    this.printResults(results);
    return results;
  }

  printResults(results) {
    console.log('\n' + '='.repeat(60));
    console.log('📊 KẾT QUẢ KIỂM TRA HỆ THỐNG');
    console.log('='.repeat(60));
    
    console.log('\n🛠️  MICROSERVICES:');
    Object.entries(results.services).forEach(([service, result]) => {
      const status = result.status === 'healthy' ? '✅' : '❌';
      const time = result.responseTime ? `${result.responseTime}ms` : 'N/A';
      console.log(`   ${status} ${service.padEnd(12)}: ${result.status.padEnd(10)} ${time}`);
    });

    console.log('\n🗄️  DATABASES:');
    Object.entries(results.databases).forEach(([db, result]) => {
      const status = result.status === 'healthy' ? '✅' : '❌';
      const time = result.responseTime ? `${result.responseTime}ms` : 'N/A';
      console.log(`   ${status} ${db.padEnd(12)}: ${result.status.padEnd(10)} ${time}`);
    });

    console.log(`\n⏰ Thời gian kiểm tra: ${new Date(results.timestamp).toLocaleString()}`);
    console.log('='.repeat(60));
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Chạy monitor
if (require.main === module) {
  const monitor = new HealthMonitor();
  monitor.runComprehensiveCheck().catch(console.error);
}

module.exports = HealthMonitor;