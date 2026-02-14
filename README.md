# Blockchain-Based Voting System

A secure, decentralized, and tamper-proof online election platform that uses blockchain technology to record votes transparently.

## Features

-  Secure voter registration and authentication
-  Election management (create, activate/deactivate)
-  Blockchain-based vote storage (immutable)
-  Real-time result visualization
-  Role-based access (Admin/Voter)
-  One-person-one-vote enforcement

## Tech Stack

- **Frontend**: React.js + Bootstrap
- **Backend**: Node.js + Express
- **Blockchain**: Ethereum + Solidity
- **Database**: PostgreSQL
- **Wallet**: MetaMask
- **API Integration**: Web3.js / Ethers.js

## Project Structure

```
Blockchain-Voting-System/
├── frontend/           # React.js frontend
├── backend/           # Node.js backend API
├── blockchain/         # Solidity smart contracts
├── database/          # PostgreSQL schema
└── README.md
```

## Getting Started

### Prerequisites

- Node.js & npm
- PostgreSQL
- MetaMask browser extension
- Ganache (local blockchain) or Ethereum testnet

### Installation

1. **Setup Database**
   - Create PostgreSQL database
   - Run schema.sql

2. **Deploy Smart Contract**
   
```
bash
   cd blockchain
   npm install
   npx hardhat compile
   npx hardhat run scripts/deploy.js --network localhost
   
```

3. **Start Backend**
   
```
bash
   cd backend
   npm install
   npm start
   
```

4. **Start Frontend**
   
```
bash
   cd frontend
   npm install
   npm start
   
```

## Voting Workflow

1. **Registration**: User registers → Data stored in PostgreSQL → Wallet linked
2. **Election Creation**: Admin creates election → Smart contract deployed
3. **Vote Casting**: User selects candidate → Smart contract validates → Vote stored on blockchain
4. **Result Display**: Smart contract returns vote count → Frontend displays results

## Security Features

- Blockchain immutability
- JWT authentication
- Role-based access control
- One vote per wallet address
- Encrypted communication
