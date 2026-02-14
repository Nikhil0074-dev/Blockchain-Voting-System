import { ethers } from 'ethers';

// Contract ABI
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
  "function getAllElections() public view returns (tuple(uint256 id, string name, string description, uint256 startTime, uint256 endTime, bool isActive, address admin)[])"
];

const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

class Web3Service {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.isConnected = false;
  }

  // Check if MetaMask is installed
  isMetaMaskInstalled() {
    return typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask;
  }

  // Connect to MetaMask
  async connectWallet() {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask is not installed');
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();
      this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.signer);
      this.isConnected = true;

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          this.disconnectWallet();
        } else {
          this.connectWallet();
        }
      });

      return accounts[0];
    } catch (error) {
      console.error('Error connecting to MetaMask:', error);
      throw error;
    }
  }

  // Disconnect wallet
  disconnectWallet() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.isConnected = false;
  }

  // Get current account
  async getCurrentAccount() {
    if (!this.provider) return null;
    const accounts = await this.provider.listAccounts();
    return accounts[0]?.address || null;
  }

  // Get current chain ID
  async getChainId() {
    if (!this.provider) return null;
    const network = await this.provider.getNetwork();
    return network.chainId;
  }

  // Sign message
  async signMessage(message) {
    if (!this.signer) throw new Error('Wallet not connected');
    return await this.signer.signMessage(message);
  }

  // Get contract instance
  getContract() {
    return this.contract;
  }

  // Check if wallet is connected
  getConnectionStatus() {
    return this.isConnected;
  }
}

export default new Web3Service();
