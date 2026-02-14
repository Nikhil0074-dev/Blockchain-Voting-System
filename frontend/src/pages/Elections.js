import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { electionsAPI } from '../services/api';

const Elections = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadElections();
  }, []);

  const loadElections = async () => {
    try {
      const response = await electionsAPI.getAll();
      setElections(response.data.elections);
    } catch (error) {
      console.error('Error loading elections:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredElections = elections.filter(election => {
    if (filter === 'all') return true;
    if (filter === 'active') return election.is_active;
    if (filter === 'inactive') return !election.is_active;
    return true;
  });

  return (
    <div className="fade-in">
      <h2 className="mb-4"><i className="fas fa-vote-yea me-2"></i>Elections</h2>
      
      <div className="mb-4">
        <div className="btn-group" role="group">
          <button 
            type="button" 
            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            type="button" 
            className={`btn ${filter === 'active' ? 'btn-success' : 'btn-outline-success'}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button 
            type="button" 
            className={`btn ${filter === 'inactive' ? 'btn-secondary' : 'btn-outline-secondary'}`}
            onClick={() => setFilter('inactive')}
          >
            Inactive
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center mt-5">
          <div className="spinner-border" role="status"></div>
        </div>
      ) : filteredElections.length > 0 ? (
        <div className="row">
          {filteredElections.map((election) => (
            <div className="col-md-6 mb-4" key={election.id}>
              <div className="card election-card h-100">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">{election.name}</h5>
                  <span className={`election-status ${election.is_active ? 'active' : 'inactive'}`}>
                    {election.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="card-body">
                  <p className="card-text">{election.description}</p>
                  <div className="mb-2">
                    <small className="text-muted">
                      <i className="far fa-calendar-alt me-1"></i>
                      Start: {new Date(election.start_time).toLocaleString()}
                    </small>
                  </div>
                  <div className="mb-2">
                    <small className="text-muted">
                      <i className="far fa-calendar-alt me-1"></i>
                      End: {new Date(election.end_time).toLocaleString()}
                    </small>
                  </div>
                </div>
                <div className="card-footer">
                  <Link to={`/elections/${election.id}`} className="btn btn-primary btn-sm me-2">
                    View Details
                  </Link>
                  <Link to={`/results/${election.id}`} className="btn btn-info btn-sm">
                    Results
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center">
          <p className="text-muted">No elections found.</p>
        </div>
      )}
    </div>
  );
};

export default Elections;
