import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { electionsAPI } from '../services/api';

const Home = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadElections();
  }, []);

  const loadElections = async () => {
    try {
      const response = await electionsAPI.getActive();
      setElections(response.data.elections.slice(0, 3));
    } catch (error) {
      console.error('Error loading elections:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section className="hero-section text-center">
        <div className="container">
          <h1 className="display-4 mb-4">Blockchain-Based Voting System</h1>
          <p className="lead mb-4">
            Secure, Transparent, and Decentralized Elections
          </p>
          <div className="mt-4">
            <Link to="/register" className="btn btn-success btn-lg me-2">
              <i className="fas fa-user-plus me-2"></i>Get Started
            </Link>
            <Link to="/elections" className="btn btn-outline-light btn-lg">
              <i className="fas fa-search me-2"></i>View Elections
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-5">
        <div className="container">
          <h2 className="text-center mb-5">Why Blockchain Voting?</h2>
          <div className="row">
            <div className="col-md-4 mb-4">
              <div className="card h-100 text-center">
                <div className="card-body">
                  <i className="fas fa-shield-alt feature-icon"></i>
                  <h5>Secure</h5>
                  <p>Votes are encrypted and stored on an immutable blockchain ledger</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card h-100 text-center">
                <div className="card-body">
                  <i className="fas fa-eye feature-icon"></i>
                  <h5>Transparent</h5>
                  <p>Anyone can verify votes on the public blockchain</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card h-100 text-center">
                <div className="card-body">
                  <i className="fas fa-users feature-icon"></i>
                  <h5>Decentralized</h5>
                  <p>No single point of control - truly democratic</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Elections Section */}
      <section className="py-5 bg-light">
        <div className="container">
          <h2 className="text-center mb-4">Active Elections</h2>
          {loading ? (
            <div className="text-center">
              <div className="spinner-border" role="status"></div>
            </div>
          ) : elections.length > 0 ? (
            <div className="row">
              {elections.map((election) => (
                <div className="col-md-4 mb-4" key={election.id}>
                  <div className="card election-card h-100">
                    <div className="card-header">
                      <h5 className="mb-0">{election.name}</h5>
                    </div>
                    <div className="card-body">
                      <p className="card-text">{election.description}</p>
                      <span className="election-status active">Active</span>
                      <div className="mt-3">
                        <small className="text-muted">
                          <i className="far fa-calendar-alt me-1"></i>
                          Ends: {new Date(election.end_time).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                    <div className="card-footer">
                      <Link to={`/elections/${election.id}`} className="btn btn-primary btn-sm">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center">
              <p className="text-muted">No active elections at the moment.</p>
            </div>
          )}
          <div className="text-center mt-4">
            <Link to="/elections" className="btn btn-outline-primary">
              View All Elections
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer text-center">
        <div className="container">
          <p className="mb-0">© 2024 Blockchain Voting System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
