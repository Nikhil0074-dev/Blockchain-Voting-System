const { query } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  // Create a new user
  static async create(username, email, password, role = 'voter') {
    const passwordHash = await bcrypt.hash(password, 10);
    
    const result = await query(
      `INSERT INTO users (username, email, password_hash, role) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, username, email, role, wallet_address, is_verified, created_at`,
      [username, email, passwordHash, role]
    );
    
    return result.rows[0];
  }

  // Find user by email
  static async findByEmail(email) {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }

  // Find user by ID
  static async findById(id) {
    const result = await query(
      'SELECT id, username, email, role, wallet_address, is_verified, created_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  // Find user by wallet address
  static async findByWallet(walletAddress) {
    const result = await query(
      'SELECT * FROM users WHERE wallet_address = $1',
      [walletAddress]
    );
    return result.rows[0];
  }

  // Update wallet address
  static async updateWallet(userId, walletAddress) {
    const result = await query(
      'UPDATE users SET wallet_address = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [walletAddress, userId]
    );
    return result.rows[0];
  }

  // Verify user
  static async verify(userId) {
    const result = await query(
      'UPDATE users SET is_verified = true, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
      [userId]
    );
    return result.rows[0];
  }

  // Get all users (admin only)
  static async getAll() {
    const result = await query(
      'SELECT id, username, email, role, wallet_address, is_verified, created_at FROM users ORDER BY created_at DESC'
    );
    return result.rows;
  }

  // Compare password
  static async comparePassword(password, hash) {
    return await bcrypt.compare(password, hash);
  }
}

module.exports = User;
