class NotificationType {
  static EMAIL = 'email';
  static SMS = 'sms';
  static PUSH = 'push';
  static IN_APP = 'in_app';

  static getAll() {
    return [this.EMAIL, this.SMS, this.PUSH, this.IN_APP];
  }

  static isValid(type) {
    return this.getAll().includes(type);
  }
}

class NotificationPriority {
  static LOW = 'low';
  static MEDIUM = 'medium';
  static HIGH = 'high';
  static URGENT = 'urgent';

  static getAll() {
    return [this.LOW, this.MEDIUM, this.HIGH, this.URGENT];
  }

  static isValid(priority) {
    return this.getAll().includes(priority);
  }
}

module.exports = {
  NotificationType,
  NotificationPriority
};