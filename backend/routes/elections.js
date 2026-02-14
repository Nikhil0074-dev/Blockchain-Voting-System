const express = require('express');
const Election = require('../models/Election');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const blockchainService = require('../services/blockchain');

const router = express.Router();

// Get all elections (public)
router.get('/', async (req, res) => {
  try {
    const elections = await Election.getAll();
    const electionsWithStatus = await Promise.all(
      elections.map(async (election) => {
        const blockchainElection = await blockchainService.getElection(election.blockchain_id);
        return {
          ...election,
          isActive: blockchainElection?.isActive || election.is_active,
          blockchainData: blockchainElection
        };
      })
    );
    res.json({ elections: electionsWithStatus });
  } catch (error) {
    console.error('Get elections error:', error);
    res.status(500).json({ error: 'Failed to get elections' });
  }
});

// Get active elections (public)
router.get('/active', async (req, res) => {
  try {
    const elections = await Election.getActive();
    res.json({ elections });
  } catch (error) {
    console.error('Get active elections error:', error);
    res.status(500).json({ error: 'Failed to get active elections' });
  }
});

// Get single election (public)
router.get('/:id', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) {
      return res.status(404).json({ error: 'Election not found' });
    }

    const blockchainElection = await blockchainService.getElection(election.blockchain_id);
    const candidates = await blockchainService.getCandidates(election.blockchain_id);

    res.json({
      election: {
        ...election,
        isActive: blockchainElection?.isActive || election.is_active,
        blockchainData: blockchainElection,
        candidates
      }
    });
  } catch (error) {
    console.error('Get election error:', error);
    res.status(500).json({ error: 'Failed to get election' });
  }
});

// Create election (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, description, startTime, endTime } = req.body;

    // Create election on blockchain
    const result = await blockchainService.createElection(
      name,
      description,
      Math.floor(new Date(startTime).getTime() / 1000),
      Math.floor(new Date(endTime).getTime() / 1000)
    );

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    // Save to database
    const election = await Election.create(
      result.electionId,
      name,
      description,
      startTime,
      endTime,
      req.user.id
    );

    res.status(201).json({
      message: 'Election created successfully',
      election,
      transactionHash: result.transactionHash
    });
  } catch (error) {
    console.error('Create election error:', error);
    res.status(500).json({ error: 'Failed to create election' });
  }
});

// Start election (admin only)
router.post('/:id/start', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) {
      return res.status(404).json({ error: 'Election not found' });
    }

    const result = await blockchainService.startElection(election.blockchain_id);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    await Election.updateStatus(election.id, true);

    res.json({
      message: 'Election started successfully',
      transactionHash: result.transactionHash
    });
  } catch (error) {
    console.error('Start election error:', error);
    res.status(500).json({ error: 'Failed to start election' });
  }
});

// End election (admin only)
router.post('/:id/end', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) {
      return res.status(404).json({ error: 'Election not found' });
    }

    const result = await blockchainService.endElection(election.blockchain_id);
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    await Election.updateStatus(election.id, false);

    res.json({
      message: 'Election ended successfully',
      transactionHash: result.transactionHash
    });
  } catch (error) {
    console.error('End election error:', error);
    res.status(500).json({ error: 'Failed to end election' });
  }
});

// Delete election (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) {
      return res.status(404).json({ error: 'Election not found' });
    }

    await Election.delete(election.id);

    res.json({ message: 'Election deleted successfully' });
  } catch (error) {
    console.error('Delete election error:', error);
    res.status(500).json({ error: 'Failed to delete election' });
  }
});

module.exports = router;
