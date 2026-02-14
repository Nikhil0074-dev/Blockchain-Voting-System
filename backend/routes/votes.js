const express = require('express');
const { query } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const blockchainService = require('../services/blockchain');
const User = require('../models/User');

const router = express.Router();

// Cast a vote (authenticated voter)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { electionId, candidateId, walletAddress } = req.body;

    // Verify user has wallet linked
    const user = await User.findById(req.user.id);
    if (!user.wallet_address) {
      return res.status(400).json({ error: 'Please link your wallet first' });
    }

    // Check if user has already voted
    const hasVoted = await blockchainService.checkVoted(user.wallet_address, parseInt(electionId));
    if (hasVoted) {
      return res.status(400).json({ error: 'You have already voted in this election' });
    }

    // Cast vote on blockchain
    const result = await blockchainService.castVote(
      parseInt(electionId),
      parseInt(candidateId),
      user.wallet_address
    );

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    // Save transaction to database
    await query(
      `INSERT INTO vote_transactions (election_id, candidate_id, voter_id, wallet_address, transaction_hash) 
       VALUES ($1, $2, $3, $4, $5)`,
      [electionId, candidateId, req.user.id, user.wallet_address, result.transactionHash]
    );

    res.status(201).json({
      message: 'Vote cast successfully',
      transactionHash: result.transactionHash
    });
  } catch (error) {
    console.error('Cast vote error:', error);
    res.status(500).json({ error: 'Failed to cast vote' });
  }
});

// Check if user has voted in an election
router.get('/status/:electionId', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.wallet_address) {
      return res.json({ hasVoted: false });
    }

    const hasVoted = await blockchainService.checkVoted(user.wallet_address, parseInt(req.params.electionId));
    res.json({ hasVoted });
  } catch (error) {
    console.error('Check vote status error:', error);
    res.status(500).json({ error: 'Failed to check vote status' });
  }
});

// Get election results (public)
router.get('/results/:electionId', async (req, res) => {
  try {
    const candidates = await blockchainService.getCandidates(parseInt(req.params.electionId));
    res.json({ results: candidates });
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({ error: 'Failed to get results' });
  }
});

// Get vote transaction history for a user
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const result = await query(
      `SELECT vt.*, e.name as election_name, c.name as candidate_name, c.party 
       FROM vote_transactions vt
       JOIN elections e ON vt.election_id = e.id
       JOIN candidates c ON vt.candidate_id = c.id
       WHERE vt.voter_id = $1
       ORDER BY vt.timestamp DESC`,
      [req.user.id]
    );
    res.json({ votes: result.rows });
  } catch (error) {
    console.error('Get vote history error:', error);
    res.status(500).json({ error: 'Failed to get vote history' });
  }
});

module.exports = router;
