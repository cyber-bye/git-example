/**
 * Utility functions for tracking changes made by users
 */

class ChangeTracker {
  /**
   * Creates a new instance of the tracker
   */
  constructor(pool) {
    this.pool = pool;
  }

  /**
   * Logs a change made by a user
   * @param {string} userId - The ID of the user making the change
   * @param {string} action - The action performed (CREATE, UPDATE, DELETE)
   * @param {string} entity - The entity being modified (user, product, etc.)
   * @param {string} entityId - The ID of the entity being modified
   * @param {object} details - Additional details about the change
   */
  async logChange(userId, action, entity, entityId, details = {}) {
    const connection = await this.pool.getConnection();
    try {
      const query = `
        INSERT INTO change_log (user_id, action, entity, entity_id, details, created_at) 
        VALUES (?, ?, ?, ?, ?, NOW())
      `;
      const params = [
        userId,
        action.toUpperCase(),
        entity.toLowerCase(),
        entityId,
        JSON.stringify(details)
      ];
      
      await connection.query(query, params);
    } catch (error) {
      console.error('Error logging change:', error);
      // Don't throw error as this shouldn't break the main operation
    } finally {
      connection.release();
    }
  }

  /**
   * Adds user tracking fields to an insert query
   * @param {object} data - The data to insert
   * @param {string} userId - The ID of the user making the change
   * @returns {object} - The data with tracking fields added
   */
  addTrackingFieldsForInsert(data, userId) {
    return {
      ...data,
      created_by: userId,
      updated_by: userId,
      created_at: new Date()
    };
  }

  /**
   * Adds user tracking fields to an update query
   * @param {object} data - The data to update
   * @param {string} userId - The ID of the user making the change
   * @returns {object} - The data with tracking fields added
   */
  addTrackingFieldsForUpdate(data, userId) {
    return {
      ...data,
      updated_by: userId,
      updated_at: new Date()
    };
  }
}

module.exports = ChangeTracker;