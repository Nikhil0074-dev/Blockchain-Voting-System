const { query } = require('../config/database');

class Election {
  // Create a new election
  static async create(blockchainId, name, description, startTime, endTime, createdBy) {
    const result = await query(
      `INSERT INTO elections (blockchain_id, name, description, start_time, end_time, created_by) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [blockchainId, name, description, startTime, endTime, createdBy]
    );
    return result.rows[0];
  }

  // Find election by ID
  static async findById(id) {
    const result = await query(
      'SELECT * FROM elections WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  // Find election by blockchain ID
  static async findByBlockchainId(blockchainId) {
    const result = await query(
      'SELECT * FROM elections WHERE blockchain_id = $1',
      [blockchainId]
    );
    return result.rows[0];
  }

  // Get all elections
  static async getAll() {
    const result = await query(
      'SELECT * FROM elections ORDER BY created_at DESC'
    );
    return result.rows;
  }

  // Get active elections
  static async getActive() {
    const result = await query(
      'SELECT * FROM elections WHERE is_active = true ORDER BY created_at DESC'
    );
    return result.rows;
  }

  // Update election status
  static async updateStatus(id, isActive) {
    const result = await query(
      'UPDATE elections SET is_active = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [isActive, id]
    );
    return result.rows[0];
  }

  // Delete election
  static async delete(id) {
    const result = await query(
      'DELETE FROM elections WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  // Get elections by creator
  static async getByCreator(createdBy) {
    const result = await query(
      'SELECT * FROM elections WHERE created_by = $1 ORDER BY created_at DESC',
      [createdBy]
    );
    return result.rows;
  }
}

module.exports = Election;
