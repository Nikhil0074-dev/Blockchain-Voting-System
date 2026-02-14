import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  linkWallet: (walletAddress) => api.post('/auth/link-wallet', { walletAddress })
};

// Elections API
export const electionsAPI = {
  getAll: () => api.get('/elections'),
  getActive: () => api.get('/elections/active'),
  getById: (id) => api.get(`/elections/${id}`),
  create: (data) => api.post('/elections', data),
  start: (id) => api.post(`/elections/${id}/start`),
  end: (id) => api.post(`/elections/${id}/end`),
  delete: (id) => api.delete(`/elections/${id}`)
};

// Candidates API
export const candidatesAPI = {
  getByElection: (electionId) => api.get(`/candidates/election/${electionId}`),
  add: (data) => api.post('/candidates', data),
  delete: (id) => api.delete(`/candidates/${id}`)
};

// Votes API
export const votesAPI = {
  cast: (data) => api.post('/votes', data),
  checkStatus: (electionId) => api.get(`/votes/status/${electionId}`),
  getResults: (electionId) => api.get(`/votes/results/${electionId}`),
  getHistory: () => api.get('/votes/history')
};

export default api;
