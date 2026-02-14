import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { electionsAPI, votesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Vote = () => {
  const { electionId } = useParams();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [transactionHash, setTransactionHash] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadElection();
  }, [electionId]);

  const loadElection = async () => {
    try {
      const response = await electionsAPI.getById(electionId);
      setElection(response.data.election);
      setCandidates(response.data.election.candidates || []);
    } catch (error) {
      console.error('Error loading election:', error);
      setError('Failed to load election');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async () => {
    if (!selectedCandidate) {
      setError('Please select a candidate');
      return;
    }

    setVoting(true);
    setError('');

    try {
      const response = await votesAPI.cast({
        electionId: parseInt(electionId),
        candidateId: selectedCandidate,
        walletAddress: user.walletAddress
      });

      setSuccess('Vote cast successfully!');
      setTransactionHash(response.data.transactionHash);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cast vote');
    } finally {
      setVoting(false);
    }
  };

  const isElectionActive = () => {
    if (!election) return false;
    const now = new Date();
    const start = new Date(election.start_time);
    const end = new Date(election.end_time);
    return election.is_active && now >= start && now <= end;
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border" role="status"></div>
      </div>
    );
  }

  if (!election) {
    return (
      <div className="text-center mt-5">
        <h3>Election not found</h3>
        <Link to="/elections" className="btn btn-primary mt-3">Back to Elections</Link>
      </div>
    );
  }

  if (!user.walletAddress) {
    return (
      <div className="fade-in">
        <div className="alert alert-warning">
          <h4>Wallet Not Linked</h4>
          <p>Please link your wallet to vote. Go to your profile to connect your wallet.</p>
          <Link to="/profile" className="btn btn-primary">Go to Profile</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/elections">Elections</Link></li>
          <li className="breadcrumb-item"><Link to={`/elections/${electionId}`}>{election.name}</Link></li>
          <li className="breadcrumb-item active">Vote</li>
        </ol>
      </nav>

      <div className="card mb-4">
        <div className="card-header">
          <h3 className="mb-0">Cast Your Vote</h3>
        </div>
        <div className="card-body">
          <h4>{election.name}</h4>
          <p className="text-muted">{election.description}</p>
          
          {!isElectionActive() && (
            <div className="alert alert-warning">
              This election is not currently active. You can only vote during the active period.
            </div>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && (
        <div className="alert alert-success">
          <h5><i className="fas fa-check-circle me-2"></i>{success}</h5>
          <p className="mb-0">Thank you for voting!</p>
          {transactionHash && (
            <div className="mt-3">
              <p className="mb-1"><strong>Transaction Hash:</strong></p>
              <div className="transaction-hash">{transactionHash}</div>
            </div>
          )}
          <Link to={`/results/${electionId}`} className="btn btn-info mt-3">View Results</Link>
        </div>
      )}

      {!success && (
        <>
          <h4 className="mb-3">Select Your Candidate</h4>
          <div className="row mb-4">
            {candidates.map((candidate) => (
              <div className="col-md-4 mb-3" key={candidate.id}>
                <div 
                  className={`card candidate-card h-100 ${selectedCandidate === candidate.id ? 'selected' : ''}`}
                  onClick={() => isElectionActive() && setSelectedCandidate(candidate.id)}
                  style={{ cursor: isElectionActive() ? 'pointer' : 'not-allowed' }}
                >
                  <div className="card-body text-center">
                    <i className="fas fa-user-circle fa-4x mb-3 text-secondary"></i>
                    <h5>{candidate.name}</h5>
                    <p className="text-muted">{candidate.party}</p>
                    {selectedCandidate === candidate.id && (
                      <span className="badge bg-success">Selected</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button 
            className="btn btn-success btn-lg" 
            onClick={handleVote}
            disabled={!selectedCandidate || voting || !isElectionActive()}
          >
            {voting ? 'Processing...' : 'Cast Vote'}
          </button>
        </>
      )}
    </div>
  );
};

export default Vote;
