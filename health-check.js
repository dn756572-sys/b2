const SQLServerClient = require('./src/infrastructure/persistence/database/sql-server-client');
const { getQueueStatus } = require('./src/infrastructure/queue/message-queue');

async function healthCheck() {
  const checks = {
    database: false,
    messageQueue: false,
    overall: false
  };

  try {
    // Check database connection
    const dbHealth = await SQLServerClient.healthCheck();
    checks.database = dbHealth.status === 'healthy';

    // Check message queue connection
    const queueStatus = await getQueueStatus('notifications_email');
    checks.messageQueue = !!queueStatus;

    // Overall health
    checks.overall = checks.database && checks.messageQueue;

    console.log('Health Check Results:', checks);

    if (checks.overall) {
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (error) {
    console.error('Health check failed:', error);
    process.exit(1);
  }
}

// Run health check if this file is executed directly
if (require.main === module) {
  healthCheck();
}

module.exports = healthCheck;