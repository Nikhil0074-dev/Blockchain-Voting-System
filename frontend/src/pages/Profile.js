import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import web3Service from '../services/web3';
import { votesAPI } from '../services/api';

const Profile = () => {
  const { user, linkWallet } = useAuth();
  const [walletAddress, setWalletAddress] = useState(user?.walletAddress || '');
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [voteHistory, setVoteHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    setWalletAddress(user?.walletAddress || '');
    loadVoteHistory();
  }, [user]);

  const loadVoteHistory = async () => {
    try {
      const response = await votesAPI.getHistory();
      setVoteHistory(response.data.votes || []);
    } catch (error) {
      console.error('Error loading vote history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const connectWallet = async () => {
    setConnecting(true);
    setError('');
    setSuccess('');

    try {
      const address = await web3Service.connectWallet();
      setWalletAddress(address);
      await linkWallet(address);
      setSuccess('Wallet connected and linked successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setConnecting(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Address copied to clipboard!');
  };

  return (
    <div className="fade-in">
      <h2 className="mb-4"><i className="fas fa-user-circle me-2"></i>Profile</h2>

      <div className="row">
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">User Information</h5>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <label className="form-label">Username</label>
                <input type="text" className="form-control" value={user?.username || ''} readOnly />
              </div>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={user?.email || ''} readOnly />
              </div>
              <div className="mb-3">
                <label className="form-label">Role</label>
                <input type="text" className="form-control" value={user?.role || ''} readOnly />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Wallet Connection</h5>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-danger">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}
              
              {walletAddress ? (
                <div>
                  <div className="alert alert-success">
                    <i className="fas fa-check-circle me-2"></i>Wallet Connected
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Wallet Address</label>
                    <div className="input-group">
                      <input 
                        type="text" 
                        className="form-control" 
                        value={walletAddress} 
                        readOnly 
                      />
                      <button 
                        className="btn btn-outline-secondary" 
                        onClick={() => copyToClipboard(walletAddress)}
                      >
                        <i className="fas fa-copy"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="alert alert-warning">
                    <i className="fas fa-exclamation-triangle me-2"></i>Wallet Not Connected
                  </div>
                  <p className="text-muted">Connect your wallet to participate in voting.</p>
                  <button 
                    className="btn btn-primary" 
                    onClick={connectWallet}
                    disabled={connecting}
                  >
                    {connecting ? 'Connecting...' : 'Connect Wallet'}
                  </button>
                  {!web3Service.isMetaMaskInstalled() && (
                    <p className="text-danger mt-2">Please install MetaMask to connect your wallet.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">Vote History</h5>
            </div>
            <div className="card-body">
              {loadingHistory ? (
                <div className="text-center">
                  <div className="spinner-border" role="status"></div>
                </div>
              ) : voteHistory.length > 0 ? (
                <div className="list-group">
                  {voteHistory.map((vote, index) => (
                    <div key={index} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <h6 className="mb-1">{vote.election_name}</h6>
                          <small className="text-muted">
                            Voted for: {vote.candidate_name} ({vote.party})
                          </small>
                        </div>
                        <small className="text-muted">
                          {new Date(vote.timestamp).toLocaleDateString()}
                        </small>
                      </div>
                      <div className="mt-2">
                        <small className="text-muted">TX: {vote.transaction_hash.substring(0, 10)}...</small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted">
                  <p>No vote history yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
