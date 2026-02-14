// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Voting {
    // Struct to represent a candidate
    struct Candidate {
        uint256 id;
        string name;
        string party;
        uint256 voteCount;
    }

    // Struct to represent an election
    struct Election {
        uint256 id;
        string name;
        string description;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        address admin;
    }

    // State variables
    mapping(uint256 => Election) public elections;
    mapping(uint256 => Candidate[]) public candidatesByElection;
    mapping(address => mapping(uint256 => bool)) public hasVoted; // wallet -> electionId -> hasVoted
    
    uint256 public electionCount;
    
    // Events
    event ElectionCreated(uint256 indexed electionId, string name, address admin);
    event CandidateAdded(uint256 indexed electionId, uint256 candidateId, string name);
    event VoteCast(uint256 indexed electionId, uint256 indexed candidateId, address voter);
    event ElectionStarted(uint256 indexed electionId);
    event ElectionEnded(uint256 indexed electionId);

    // Modifier to check if caller is admin of the election
    modifier onlyAdmin(uint256 _electionId) {
        require(elections[_electionId].admin == msg.sender, "Not authorized");
        _;
    }

    // Modifier to check if election is active
    modifier onlyActiveElection(uint256 _electionId) {
        require(elections[_electionId].isActive, "Election not active");
        require(block.timestamp >= elections[_electionId].startTime, "Election not started");
        require(block.timestamp <= elections[_electionId].endTime, "Election ended");
        _;
    }

    // Create a new election
    function createElection(string memory _name, string memory _description, uint256 _startTime, uint256 _endTime) public returns (uint256) {
        require(_startTime < _endTime, "Invalid time range");
        require(block.timestamp < _startTime, "Start time must be in future");

        electionCount++;
        elections[electionCount] = Election(
            electionCount,
            _name,
            _description,
            _startTime,
            _endTime,
            false, // Initially inactive
            msg.sender
        );

        emit ElectionCreated(electionCount, _name, msg.sender);
        return electionCount;
    }

    // Add a candidate to an election
    function addCandidate(uint256 _electionId, string memory _name, string memory _party) public onlyAdmin(_electionId) {
        require(bytes(_name).length > 0, "Candidate name required");
        
        Candidate[] storage candidates = candidatesByElection[_electionId];
        uint256 candidateId = candidates.length;
        
        candidates.push(Candidate(candidateId, _name, _party, 0));
        
        emit CandidateAdded(_electionId, candidateId, _name);
    }

    // Start an election
    function startElection(uint256 _electionId) public onlyAdmin(_electionId) {
        require(!elections[_electionId].isActive, "Already active");
        require(block.timestamp >= elections[_electionId].startTime, "Not started yet");
        
        elections[_electionId].isActive = true;
        emit ElectionStarted(_electionId);
    }

    // End an election
    function endElection(uint256 _electionId) public onlyAdmin(_electionId) {
        require(elections[_electionId].isActive, "Not active");
        
        elections[_electionId].isActive = false;
        emit ElectionEnded(_electionId);
    }

    // Cast a vote
    function vote(uint256 _electionId, uint256 _candidateId) public onlyActiveElection(_electionId) {
        // Check if voter has already voted
        require(!hasVoted[msg.sender][_electionId], "Already voted");
        
        // Check if candidate exists
        Candidate[] storage candidates = candidatesByElection[_electionId];
        require(_candidateId < candidates.length, "Invalid candidate");
        
        // Record vote
        hasVoted[msg.sender][_electionId] = true;
        candidates[_candidateId].voteCount++;
        
        emit VoteCast(_electionId, _candidateId, msg.sender);
    }

    // Get election details
    function getElection(uint256 _electionId) public view returns (Election memory) {
        return elections[_electionId];
    }

    // Get candidates for an election
    function getCandidates(uint256 _electionId) public view returns (Candidate[] memory) {
        return candidatesByElection[_electionId];
    }

    // Get vote count for a candidate
    function getVoteCount(uint256 _electionId, uint256 _candidateId) public view returns (uint256) {
        Candidate[] storage candidates = candidatesByElection[_electionId];
        require(_candidateId < candidates.length, "Invalid candidate");
        return candidates[_candidateId].voteCount;
    }

    // Check if an address has voted in an election
    function checkVoted(address _voter, uint256 _electionId) public view returns (bool) {
        return hasVoted[_voter][_electionId];
    }

    // Get total candidates count
    function getCandidateCount(uint256 _electionId) public view returns (uint256) {
        return candidatesByElection[_electionId].length;
    }

    // Get all elections (simplified - returns single election for demo)
    function getAllElections() public view returns (Election[] memory) {
        Election[] memory allElections = new Election[](electionCount);
        for (uint256 i = 1; i <= electionCount; i++) {
            allElections[i - 1] = elections[i];
        }
        return allElections;
    }
}
