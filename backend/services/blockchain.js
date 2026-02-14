const { ethers } = require('ethers');
require('dotenv').config();

// Contract ABI - Main functions needed
const CONTRACT_ABI = [
  "function createElection(string memory _name, string memory _description, uint256 _startTime, uint256 _endTime) public returns (uint256)",
  "function addCandidate(uint256 _electionId, string memory _name, string memory _party) public",
  "function startElection(uint256 _electionId) public",
  "function endElection(uint256 _electionId) public",
  "function vote(uint256 _electionId, uint256 _candidateId) public",
  "function getElection(uint256 _electionId) public view returns (tuple(uint256 id, string name, string description, uint256 startTime, uint256 endTime, bool isActive, address admin))",
  "function getCandidates(uint256 _electionId) public view returns (tuple(uint256 id, string name, string party, uint256 voteCount)[])",
  "function getVoteCount(uint256 _electionId, uint256 _candidateId) public view returns (uint256)",
  "function checkVoted(address _voter, uint256 _electionId) public view returns (bool)",
  "function electionCount() public view returns (uint256)",
  "function getAllElections() public view returns (tuple(uint256 id, string name, string description, uint256 startTime, uint256 endTime, bool isActive, address admin)[])",
  "event ElectionCreated(uint256 indexed electionId, string name, address admin)",
  "event CandidateAdded(uint256 indexed electionId, uint256 candidateId, string name)",
  "event VoteCast(uint256 indexed electionId, uint256 indexed candidateId, address voter)",
  "event ElectionStarted(uint256 indexed electionId)",
  "event ElectionEnded(uint256 indexed electionId)"
];

let provider;
let contract;
let wallet;

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

const initializeBlockchain = async () => {
  try {
    // Connect to blockchain (Ganache or testnet)
    const rpcUrl = process.env.BLOCKCHAIN_RPC_URL || 'http://127.0.0.1:8545';
    const privateKey = process.env.PRIVATE_KEY || '0x0000000000000000000000000000000000000000000000000000000000000000';

    provider = new ethers.JsonRpcProvider(rpcUrl);
    wallet = new ethers.Wallet(privateKey, provider);
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

    // Test connection
    const electionCount = await contract.electionCount();
    console.log(`Connected to blockchain. Election count: ${electionCount}`);
    
    return true;
  } catch (error) {
    console.error('Failed to initialize blockchain:', error.message);
    return false;
  }
};

// Create a new election
const createElection = async (name, description, startTime, endTime) => {
  try {
    const tx = await contract.createElection(name, description, startTime, endTime);
    const receipt = await tx.wait();
    
    // Get election ID from event
    const event = receipt.logs.find(log => log.fragment && log.fragment.name === 'ElectionCreated');
    const electionId = event ? event.args.electionId : null;
    
    return { success: true, electionId, transactionHash: receipt.hash };
  } catch (error) {
    console.error('Error creating election:', error);
    return { success: false, error: error.message };
  }
};

// Add a candidate to an election
const addCandidate = async (electionId, name, party) => {
  try {
    const tx = await contract.addCandidate(electionId, name, party);
    const receipt = await tx.wait();
    return { success: true, transactionHash: receipt.hash };
  } catch (error) {
    console.error('Error adding candidate:', error);
    return { success: false, error: error.message };
  }
};

// Start an election
const startElection = async (electionId) => {
  try {
    const tx = await contract.startElection(electionId);
    const receipt = await tx.wait();
    return { success: true, transactionHash: receipt.hash };
  } catch (error) {
    console.error('Error starting election:', error);
    return { success: false, error: error.message };
  }
};

// End an election
const endElection = async (electionId) => {
  try {
    const tx = await contract.endElection(electionId);
    const receipt = await tx.wait();
    return { success: true, transactionHash: receipt.hash };
  } catch (error) {
    console.error('Error ending election:', error);
    return { success: false, error: error.message };
  }
};

// Cast a vote
const castVote = async (electionId, candidateId, voterAddress) => {
  try {
    // Create a contract instance with the voter's wallet
    const voterWallet = new ethers.Wallet(process.env.VOTER_PRIVATE_KEY || privateKey, provider);
    const voterContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, voterWallet);
    
    const tx = await voterContract.vote(electionId, candidateId);
    const receipt = await tx.wait();
    
    return { success: true, transactionHash: receipt.hash };
  } catch (error) {
    console.error('Error casting vote:', error);
    return { success: false, error: error.message };
  }
};

// Get election details
const getElection = async (electionId) => {
  try {
    const election = await contract.getElection(electionId);
    return {
      id: election.id,
      name: election.name,
      description: election.description,
      startTime: election.startTime,
      endTime: election.endTime,
      isActive: election.isActive,
      admin: election.admin
    };
  } catch (error) {
    console.error('Error getting election:', error);
    return null;
  }
};

// Get all elections
const getAllElections = async () => {
  try {
    const elections = await contract.getAllElections();
    return elections.map(e => ({
      id: e.id,
      name: e.name,
      description: e.description,
      startTime: e.startTime,
      endTime: e.endTime,
      isActive: e.isActive,
      admin: e.admin
    }));
  } catch (error) {
    console.error('Error getting elections:', error);
    return [];
  }
};

// Get candidates for an election
const getCandidates = async (electionId) => {
  try {
    const candidates = await contract.getCandidates(electionId);
    return candidates.map(c => ({
      id: c.id,
      name: c.name,
      party: c.party,
      voteCount: c.voteCount
    }));
  } catch (error) {
    console.error('Error getting candidates:', error);
    return [];
  }
};

// Get vote count for a candidate
const getVoteCount = async (electionId, candidateId) => {
  try {
    return await contract.getVoteCount(electionId, candidateId);
  } catch (error) {
    console.error('Error getting vote count:', error);
    return 0;
  }
};

// Check if voter has voted
const checkVoted = async (voterAddress, electionId) => {
  try {
    return await contract.checkVoted(voterAddress, electionId);
  } catch (error) {
    console.error('Error checking voted status:', error);
    return false;
  }
};

module.exports = {
  initializeBlockchain,
  createElection,
  addCandidate,
  startElection,
  endElection,
  castVote,
  getElection,
  getAllElections,
  getCandidates,
  getVoteCount,
  checkVoted,
  contract,
  provider,
  wallet
};
