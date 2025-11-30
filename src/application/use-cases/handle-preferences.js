class HandlePreferencesUseCase {
  constructor({ userServiceClient, eventPublisher }) {
    this.userServiceClient = userServiceClient;
    this.eventPublisher = eventPublisher;
  }

  async updateUserPreferences(command) {
    const { userId, preferences } = command;

    try {
      // Gọi user service để cập nhật preferences
      const result = await this.userServiceClient.updateNotificationPreferences(userId, preferences);

      // Publish event
      await this.eventPublisher.publish('user.preferences.updated', {
        userId,
        preferences: result.preferences
      });

      return result;
    } catch (error) {
      console.error('Update preferences error:', error);
      await this.eventPublisher.publish('user.preferences.update_failed', {
        userId,
        error: error.message
      });
      throw error;
    }
  }

  async getUserPreferences(query) {
    const { userId } = query;

    try {
      const preferences = await this.userServiceClient.getNotificationPreferences(userId);
      
      return {
        userId,
        preferences: preferences || this.getDefaultPreferences()
      };
    } catch (error) {
      console.warn('Get preferences error, returning defaults:', error.message);
      return {
        userId,
        preferences: this.getDefaultPreferences(),
        usingDefaults: true
      };
    }
  }

  getDefaultPreferences() {
    return {
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      orderUpdates: true,
      promotions: true,
      marketing: false
    };
  }

  async bulkUpdatePreferences(command) {
    const { usersPreferences } = command;

    const results = {
      successful: [],
      failed: []
    };

    for (const userPref of usersPreferences) {
      try {
        const result = await this.updateUserPreferences({
          userId: userPref.userId,
          preferences: userPref.preferences
        });
        results.successful.push({
          userId: userPref.userId,
          result
        });
      } catch (error) {
        results.failed.push({
          userId: userPref.userId,
          error: error.message
        });
      }
    }

    // Publish summary event
    await this.eventPublisher.publish('user.preferences.bulk_updated', {
      total: usersPreferences.length,
      successful: results.successful.length,
      failed: results.failed.length
    });

    return results;
  }
}

module.exports = HandlePreferencesUseCase;