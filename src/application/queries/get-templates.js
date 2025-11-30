class GetTemplatesQuery {
  constructor({
    types = [],
    isActive = true,
    searchTerm = '',
    limit = 50,
    offset = 0,
    includeInactive = false
  }) {
    this.types = types;
    this.isActive = isActive;
    this.searchTerm = searchTerm;
    this.limit = Math.min(limit, 100);
    this.offset = offset;
    this.includeInactive = includeInactive;
    this.queryType = 'GET_TEMPLATES';

    this.validate();
  }

  validate() {
    if (this.limit < 1 || this.limit > 100) {
      throw new Error('Limit must be between 1 and 100');
    }

    if (this.offset < 0) {
      throw new Error('Offset cannot be negative');
    }
  }

  buildFilters() {
    const filters = {};

    if (this.types.length > 0) {
      filters.type = { $in: this.types };
    }

    if (!this.includeInactive) {
      filters.isActive = this.isActive;
    }

    if (this.searchTerm) {
      filters.$or = [
        { name: { $regex: this.searchTerm, $options: 'i' } },
        { description: { $regex: this.searchTerm, $options: 'i' } },
        { body: { $regex: this.searchTerm, $options: 'i' } }
      ];
    }

    return filters;
  }

  buildSort() {
    return { name: 1 }; // Sort by name ascending
  }

  toJSON() {
    return {
      types: this.types,
      isActive: this.isActive,
      searchTerm: this.searchTerm,
      limit: this.limit,
      offset: this.offset,
      includeInactive: this.includeInactive,
      queryType: this.queryType
    };
  }
}

module.exports = GetTemplatesQuery;