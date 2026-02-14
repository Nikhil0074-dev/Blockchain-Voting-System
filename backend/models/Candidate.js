const { query } = require('../config/database');

class Candidate {
  // Create a new candidate
  static async create(electionId, blockchainCandidateId, name, party) {
    const result = await query(
      `INSERT INTO candidates (election_id, blockchain_candidate_id, name, party) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [electionId, blockchainCandidateId, name, party]
    );
    return result.rows[0];
  }

  // Find candidate by ID
  static async findById(id) {
    const result = await query(
      'SELECT * FROM candidates WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  // Get all candidates for an election
  static async findByElection(electionId) {
    const result = await query(
      'SELECT * FROM candidates WHERE election_id = $1 ORDER BY id',
      [electionId]
    );
    return result.rows;
  }

  // Find candidate by blockchain ID
  static async findByBlockchainId(blockchainCandidateId, electionId) {
    const result = await query(
      'SELECT * FROM candidates WHERE blockchain_candidate_id = $1 AND election_id = $2',
      [blockchainCandidateId, electionId]
    );
    return result.rows[0];
  }

  // Delete candidate
  static async delete(id) {
    const result = await query(
      'DELETE FROM candidates WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  // Delete all candidates for an election
  static async deleteByElection(electionId) {
    const result = await query(
      'DELETE FROM candidates WHERE election_id = $1 RETURNING *',
      [electionId]
    );
    return result.rows;
  }
}

module.exports = Candidate;
