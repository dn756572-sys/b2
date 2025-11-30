const axios = require('axios');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/service-discovery.log' })
  ]
});

class ServiceDiscoveryClient {
  constructor() {
    this.baseURL = process.env.SERVICE_DISCOVERY_URL || 'http://localhost:3001';
    this.serviceName = 'notification-service';
    this.serviceId = null;
    this.heartbeatInterval = null;
  }

  async registerWithDiscovery() {
    const serviceData = {
      name: this.serviceName,
      version: '1.0.0',
      url: process.env.SERVICE_URL || `http://localhost:${process.env.PORT || 3005}`,
      healthEndpoint: '/health',
      metadata: {
        type: 'notification',
        capabilities: ['email', 'sms', 'push', 'in_app'],
        rateLimit: 1000
      }
    };

    try {
      const response = await axios.post(`${this.baseURL}/api/registry/register`, serviceData);
      this.serviceId = response.data.serviceId;
      
      logger.info('✅ Registered with service discovery', {
        serviceId: this.serviceId,
        serviceName: this.serviceName
      });

      // Start heartbeat
      this.startHeartbeat();

      return response.data;
    } catch (error) {
      logger.error('Failed to register with service discovery:', error.message);
      throw error;
    }
  }

  async deregisterFromDiscovery() {
    if (!this.serviceId) return;

    try {
      await axios.delete(`${this.baseURL}/api/registry/deregister/${this.serviceId}`);
      
      // Stop heartbeat
      if (this.heartbeatInterval) {
        clearInterval(this.heartbeatInterval);
      }

      logger.info('Deregistered from service discovery', {
        serviceId: this.serviceId
      });
    } catch (error) {
      logger.error('Failed to deregister from service discovery:', error.message);
    }
  }

  startHeartbeat() {
    // Send heartbeat every 30 seconds
    this.heartbeatInterval = setInterval(async () => {
      try {
        await axios.put(`${this.baseURL}/api/registry/heartbeat/${this.serviceId}`);
        logger.debug('Heartbeat sent', { serviceId: this.serviceId });
      } catch (error) {
        logger.error('Heartbeat failed:', error.message);
      }
    }, 30000);
  }

  async discoverService(serviceName) {
    try {
      const response = await axios.get(`${this.baseURL}/api/discovery/services/${serviceName}`);
      return response.data;
    } catch (error) {
      logger.error(`Failed to discover service ${serviceName}:`, error.message);
      return null;
    }
  }

  async getAllServices() {
    try {
      const response = await axios.get(`${this.baseURL}/api/discovery/services`);
      return response.data;
    } catch (error) {
      logger.error('Failed to get all services:', error.message);
      return [];
    }
  }

  async getServiceHealth(serviceName) {
    try {
      const response = await axios.get(`${this.baseURL}/api/discovery/health/${serviceName}`);
      return response.data;
    } catch (error) {
      logger.error(`Failed to get health for ${serviceName}:`, error.message);
      return { status: 'unknown' };
    }
  }
}

// Singleton instance
const discoveryClient = new ServiceDiscoveryClient();

// Export functions for easy use
module.exports = {
  registerWithDiscovery: () => discoveryClient.registerWithDiscovery(),
  deregisterFromDiscovery: () => discoveryClient.deregisterFromDiscovery(),
  discoverService: (serviceName) => discoveryClient.discoverService(serviceName),
  getAllServices: () => discoveryClient.getAllServices(),
  getServiceHealth: (serviceName) => discoveryClient.getServiceHealth(serviceName)
};