import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { electionsAPI, votesAPI } from '../services/api';

const Results = () => {
  const { electionId } = useParams();
  const [election, setElection] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [electionId]);

  const loadData = async () => {
    try {
      const [electionResponse, resultsResponse] = await Promise.all([
        electionsAPI.getById(electionId),
        votesAPI.getResults(electionId)
      ]);
      setElection(electionResponse.data.election);
      setResults(resultsResponse.data.results || []);
    } catch (error) {
      console.error('Error loading results:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalVotes = () => {
    return results.reduce((total, candidate) => total + parseInt(candidate.voteCount), 0);
  };

  const getPercentage = (voteCount) => {
    const total = getTotalVotes();
    if (total === 0) return 0;
    return ((voteCount / total) * 100).toFixed(2);
  };

  const getWinningCandidate = () => {
    if (results.length === 0) return null;
    return results.reduce((prev, current) => 
      parseInt(current.voteCount) > parseInt(prev.voteCount) ? current : prev
    );
  };

  const winningCandidate = getWinningCandidate();

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border" role="status"></div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/elections">Elections</Link></li>
          <li className="breadcrumb-item"><Link to={`/elections/${electionId}`}>{election?.name}</Link></li>
          <li className="breadcrumb-item active">Results</li>
        </ol>
      </nav>

      <div className="card mb-4">
        <div className="card-header">
          <h3 className="mb-0"><i className="fas fa-chart-bar me-2"></i>Election Results</h3>
        </div>
        <div className="card-body">
          <h4>{election?.name}</h4>
          <p className="text-muted">{election?.description}</p>
          <div className="row mt-3">
            <div className="col-md-4">
              <div className="card bg-light">
                <div className="card-body text-center">
                  <h2 className="mb-0">{getTotalVotes()}</h2>
                  <p className="text-muted mb-0">Total Votes</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card bg-light">
                <div className="card-body text-center">
                  <h2 className="mb-0">{results.length}</h2>
                  <p className="text-muted mb-0">Candidates</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card bg-light">
                <div className="card-body text-center">
                  <h2 className="mb-0">
                    <span className={`election-status ${election?.is_active ? 'active' : 'inactive'}`}>
                      {election?.is_active ? 'Active' : 'Ended'}
                    </span>
                  </h2>
                  <p className="text-muted mb-0">Status</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {winningCandidate && getTotalVotes() > 0 && (
        <div className="alert alert-success">
          <h5><i className="fas fa-trophy me-2"></i>Leading: {winningCandidate.name}</h5>
          <p className="mb-0">{winningCandidate.voteCount} votes ({getPercentage(winningCandidate.voteCount)}%)</p>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Vote Distribution</h5>
        </div>
        <div className="card-body">
          {results.length > 0 ? (
            results.map((candidate, index) => (
              <div key={candidate.id} className="mb-4">
                <div className="d-flex justify-content-between mb-1">
                  <span>
                    <strong>{candidate.name}</strong>
                    {candidate.name === winningCandidate?.name && getTotalVotes() > 0 && (
                      <span className="badge bg-warning text-dark ms-2">Leading</span>
                    )}
                  </span>
                  <span>{candidate.voteCount} votes ({getPercentage(candidate.voteCount)}%)</span>
                </div>
                <div className="progress">
                  <div 
                    className="progress-bar" 
                    role="progressbar" 
                    style={{ 
                      width: `${getPercentage(candidate.voteCount)}%`,
                      backgroundColor: index === 0 ? '#27ae60' : '#3498db'
                    }}
                  ></div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-muted">
              <p>No votes have been cast yet.</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4">
        <Link to={`/elections/${electionId}`} className="btn btn-outline-secondary">
          Back to Election
        </Link>
      </div>
    </div>
  );
};

export default Results;
