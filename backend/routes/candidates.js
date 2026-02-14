const express = require('express');
const Candidate = require('../models/Candidate');
const Election = require('../models/Election');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const blockchainService = require('../services/blockchain');

const router = express.Router();

// Get candidates for an election (public)
router.get('/election/:electionId', async (req, res) => {
  try {
    const election = await Election.findById(req.params.electionId);
    if (!election) {
      return res.status(404).json({ error: 'Election not found' });
    }

    const candidates = await blockchainService.getCandidates(election.blockchain_id);

    res.json({ candidates });
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({ error: 'Failed to get candidates' });
  }
});

// Add candidate to an election (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { electionId, name, party } = req.body;

    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ error: 'Election not found' });
    }

    // Add candidate to blockchain
    const result = await blockchainService.addCandidate(election.blockchain_id, name, party);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    // Get candidate count from blockchain
    const candidateCount = await blockchainService.getCandidates(election.blockchain_id);
    const blockchainCandidateId = candidateCount.length - 1;

    // Save to database
    const candidate = await Candidate.create(electionId, blockchainCandidateId, name, party);

    res.status(201).json({
      message: 'Candidate added successfully',
      candidate,
      transactionHash: result.transactionHash
    });
  } catch (error) {
    console.error('Add candidate error:', error);
    res.status(500).json({ error: 'Failed to add candidate' });
  }
});

// Delete candidate (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    await Candidate.delete(candidate.id);

    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    console.error('Delete candidate error:', error);
    res.status(500).json({ error: 'Failed to delete candidate' });
  }
});

module.exports = router;
