class GetNotificationsQuery {
  constructor({
    userId,
    types = [],
    statuses = [],
    limit = 20,
    offset = 0,
    startDate,
    endDate,
    includeRead = true
  }) {
    this.userId = userId;
    this.types = types;
    this.statuses = statuses;
    this.limit = Math.min(limit, 100); // Max 100 records
    this.offset = offset;
    this.startDate = startDate;
    this.endDate = endDate;
    this.includeRead = includeRead;
    this.queryType = 'GET_NOTIFICATIONS';

    this.validate();
  }

  validate() {
    if (!this.userId) {
      throw new Error('User ID is required');
    }

    if (this.limit < 1 || this.limit > 100) {
      throw new Error('Limit must be between 1 and 100');
    }

    if (this.offset < 0) {
      throw new Error('Offset cannot be negative');
    }

    // Validate date range
    if (this.startDate && this.endDate && this.startDate > this.endDate) {
      throw new Error('Start date cannot be after end date');
    }
  }

  buildFilters() {
    const filters = {
      userId: this.userId
    };

    if (this.types.length > 0) {
      filters.type = { $in: this.types };
    }

    if (this.statuses.length > 0) {
      filters.status = { $in: this.statuses };
    }

    if (!this.includeRead) {
      filters.readAt = null;
    }

    // Date range filter
    if (this.startDate || this.endDate) {
      filters.createdAt = {};
      if (this.startDate) {
        filters.createdAt.$gte = this.startDate;
      }
      if (this.endDate) {
        filters.createdAt.$lte = this.endDate;
      }
    }

    return filters;
  }

  toJSON() {
    return {
      userId: this.userId,
      types: this.types,
      statuses: this.statuses,
      limit: this.limit,
      offset: this.offset,
      startDate: this.startDate,
      endDate: this.endDate,
      includeRead: this.includeRead,
      queryType: this.queryType
    };
  }
}

module.exports = GetNotificationsQuery;