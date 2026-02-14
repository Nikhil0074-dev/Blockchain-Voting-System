import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { electionsAPI, candidatesAPI } from '../services/api';

const AdminDashboard = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [selectedElection, setSelectedElection] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startTime: '',
    endTime: ''
  });
  const [candidateData, setCandidateData] = useState({
    name: '',
    party: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

  const handleCreateElection = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await electionsAPI.create(formData);
      setSuccess('Election created successfully!');
      setShowModal(false);
      setFormData({ name: '', description: '', startTime: '', endTime: '' });
      loadElections();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create election');
    }
  };

  const handleStartElection = async (id) => {
    try {
      await electionsAPI.start(id);
      loadElections();
    } catch (err) {
      console.error('Error starting election:', err);
    }
  };

  const handleEndElection = async (id) => {
    try {
      await electionsAPI.end(id);
      loadElections();
    } catch (err) {
      console.error('Error ending election:', err);
    }
  };

  const handleDeleteElection = async (id) => {
    if (!window.confirm('Are you sure you want to delete this election?')) return;
    
    try {
      await electionsAPI.delete(id);
      loadElections();
    } catch (err) {
      console.error('Error deleting election:', err);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await candidatesAPI.add({
        electionId: selectedElection,
        name: candidateData.name,
        party: candidateData.party
      });
      setSuccess('Candidate added successfully!');
      setShowCandidateModal(false);
      setCandidateData({ name: '', party: '' });
      setSelectedElection(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add candidate');
    }
  };

  const openCandidateModal = (electionId) => {
    setSelectedElection(electionId);
    setShowCandidateModal(true);
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border" role="status"></div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2><i className="fas fa-cogs me-2"></i>Admin Dashboard</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <i className="fas fa-plus me-2"></i>Create Election
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">Manage Elections</h5>
        </div>
        <div className="card-body">
          {elections.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Start Time</th>
                    <th>End Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {elections.map((election) => (
                    <tr key={election.id}>
                      <td>{election.name}</td>
                      <td>
                        <span className={`election-status ${election.is_active ? 'active' : 'inactive'}`}>
                          {election.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{new Date(election.start_time).toLocaleString()}</td>
                      <td>{new Date(election.end_time).toLocaleString()}</td>
                      <td>
                        <button 
                          className="btn btn-success btn-sm me-1" 
                          onClick={() => handleStartElection(election.id)}
                          disabled={election.is_active}
                        >
                          Start
                        </button>
                        <button 
                          className="btn btn-warning btn-sm me-1" 
                          onClick={() => handleEndElection(election.id)}
                          disabled={!election.is_active}
                        >
                          End
                        </button>
                        <button 
                          className="btn btn-info btn-sm me-1" 
                          onClick={() => openCandidateModal(election.id)}
                        >
                          Add Candidate
                        </button>
                        <button 
                          className="btn btn-danger btn-sm" 
                          onClick={() => handleDeleteElection(election.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-muted">No elections created yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Election Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create Election</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleCreateElection}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Election Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows="3"
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Start Time</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">End Time</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
                  <button type="submit" className="btn btn-primary">Create</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Candidate Modal */}
      {showCandidateModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add Candidate</h5>
                <button type="button" className="btn-close" onClick={() => setShowCandidateModal(false)}></button>
              </div>
              <form onSubmit={handleAddCandidate}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Candidate Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={candidateData.name}
                      onChange={(e) => setCandidateData({ ...candidateData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Party/Organization</label>
                    <input
                      type="text"
                      className="form-control"
                      value={candidateData.party}
                      onChange={(e) => setCandidateData({ ...candidateData, party: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowCandidateModal(false)}>Close</button>
                  <button type="submit" className="btn btn-primary">Add Candidate</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
