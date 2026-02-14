import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { electionsAPI, candidatesAPI, votesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ElectionDetail = () => {
  const { id } = useParams();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasVoted, setHasVoted] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadElection();
  }, [id]);

  useEffect(() => {
    if (user) {
      checkVotedStatus();
    }
  }, [id, user]);

  const loadElection = async () => {
    try {
      const response = await electionsAPI.getById(id);
      setElection(response.data.election);
      setCandidates(response.data.election.candidates || []);
    } catch (error) {
      console.error('Error loading election:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkVotedStatus = async () => {
    try {
      const response = await votesAPI.checkStatus(id);
      setHasVoted(response.data.hasVoted);
    } catch (error) {
      console.error('Error checking vote status:', error);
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

  return (
    <div className="fade-in">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/elections">Elections</Link></li>
          <li className="breadcrumb-item active">{election.name}</li>
        </ol>
      </nav>

      <div className="card mb-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h3 className="mb-0">{election.name}</h3>
          <span className={`election-status ${election.is_active ? 'active' : 'inactive'}`}>
            {election.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
        <div className="card-body">
          <p className="lead">{election.description}</p>
          <div className="row mt-4">
            <div className="col-md-6">
              <p><strong><i className="far fa-calendar-alt me-2"></i>Start:</strong> {new Date(election.start_time).toLocaleString()}</p>
            </div>
            <div className="col-md-6">
              <p><strong><i className="far fa-calendar-alt me-2"></i>End:</strong> {new Date(election.end_time).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <h4 className="mb-3">Candidates</h4>
      
      {candidates.length > 0 ? (
        <div className="row mb-4">
          {candidates.map((candidate) => (
            <div className="col-md-4 mb-3" key={candidate.id}>
              <div className="card candidate-card h-100">
                <div className="card-body text-center">
                  <i className="fas fa-user-circle fa-4x mb-3 text-secondary"></i>
                  <h5>{candidate.name}</h5>
                  <p className="text-muted">{candidate.party}</p>
                  {election.is_active && isElectionActive() && !hasVoted && user && (
                    <Link to={`/vote/${id}`} className="btn btn-success">
                      Vote for {candidate.name}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="alert alert-info">No candidates have been added yet.</div>
      )}

      {hasVoted && (
        <div className="alert alert-success">
          <i className="fas fa-check-circle me-2"></i>
          You have already voted in this election. Thank you for participating!
        </div>
      )}

      <div className="mt-4">
        <Link to={`/results/${id}`} className="btn btn-info me-2">
          <i className="fas fa-chart-bar me-2"></i>View Results
        </Link>
        <Link to="/elections" className="btn btn-outline-secondary">
          Back to Elections
        </Link>
      </div>
    </div>
  );
};

export default ElectionDetail;
