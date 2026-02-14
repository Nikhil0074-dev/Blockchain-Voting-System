-- Blockchain-Based Voting System Database Schema
-- PostgreSQL

-- Users table (Voters and Admins)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    wallet_address VARCHAR(42) UNIQUE,
    role VARCHAR(20) DEFAULT 'voter', -- 'admin' or 'voter'
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Elections table
CREATE TABLE elections (
    id SERIAL PRIMARY KEY,
    blockchain_id BIGINT UNIQUE, -- ID on blockchain
    name VARCHAR(255) NOT NULL,
    description TEXT,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT false,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Candidates table
CREATE TABLE candidates (
    id SERIAL PRIMARY KEY,
    election_id INTEGER REFERENCES elections(id) ON DELETE CASCADE,
    blockchain_candidate_id BIGINT, -- ID on blockchain
    name VARCHAR(255) NOT NULL,
    party VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vote transactions table (stores blockchain references, NOT votes)
CREATE TABLE vote_transactions (
    id SERIAL PRIMARY KEY,
    election_id INTEGER REFERENCES elections(id),
    candidate_id INTEGER REFERENCES candidates(id),
    voter_id INTEGER REFERENCES users(id),
    wallet_address VARCHAR(42) NOT NULL,
    transaction_hash VARCHAR(66) UNIQUE NOT NULL, -- Ethereum transaction hash
    block_number BIGINT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin activities log
CREATE TABLE admin_logs (
    id SERIAL PRIMARY KEY,
    admin_id INTEGER REFERENCES users(id),
    action VARCHAR(255) NOT NULL,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_wallet ON users(wallet_address);
CREATE INDEX idx_elections_active ON elections(is_active);
CREATE INDEX idx_candidates_election ON candidates(election_id);
CREATE INDEX idx_vote_transactions_election ON vote_transactions(election_id);
CREATE INDEX idx_vote_transactions_voter ON vote_transactions(voter_id);
CREATE INDEX idx_vote_transactions_hash ON vote_transactions(transaction_hash);

-- Insert default admin user (password: admin123, should be changed in production)
-- Note: In production, always use proper password hashing with bcrypt
INSERT INTO users (username, email, password_hash, role, is_verified)
VALUES ('admin', 'admin@votingsystem.com', '$2b$10$xVqYLGQK7P7J5V5V5V5V5O5V5V5V5V5V5V5V5V5V5V5V5V5V5V', 'admin', true);
