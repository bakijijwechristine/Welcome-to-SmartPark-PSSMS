import React, { useState } from 'react';
import axios from 'axios';
import CarManagement from './components/CarManagement';
import ParkingSlotManagement from './components/ParkingSlotManagement';
import ParkingRecordManagement from './components/ParkingRecordManagement';
import PaymentManagement from './components/PaymentManagement';
import Reports from './components/Reports';
import Dashboard from './components/Dashboard';

// API URL - using port 5001
const API_URL = 'http://localhost:5001/api';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [page, setPage] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Check if user was previously logged in
  React.useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const username = e.target.username.value;
    const password = e.target.password.value;
    
    try {
      const response = await axios.post(`${API_URL}/login`, {
        username,
        password
      });
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('username', response.data.username);
        localStorage.setItem('userRole', response.data.role);
        setIsLoggedIn(true);
      }
    } catch (err) {
      console.error('Login error:', err);
      if (err.code === 'ERR_NETWORK') {
        setError('Cannot connect to backend. Please make sure the server is running on port 5001');
      } else if (err.response) {
        setError(err.response.data?.message || 'Invalid username or password');
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('userRole');
    setIsLoggedIn(false);
    setPage('dashboard');
  };

  if (!isLoggedIn) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: 'white', padding: 32, borderRadius: 8, width: 400 }}>
          <h1 style={{ textAlign: 'center', marginBottom: 20 }}>SmartPark PSSMS</h1>
          <p style={{ textAlign: 'center', marginBottom: 20, color: '#666' }}>
            Parking Space Sales Management System
          </p>
          
          {error && (
            <div style={{ 
              background: '#fee2e2', 
              color: '#991b1b', 
              padding: 10, 
              borderRadius: 4, 
              marginBottom: 16,
              fontSize: 14,
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}
          
          <form onSubmit={handleLogin}>
            <input 
              name="username" 
              placeholder="Username" 
              style={{ width: '100%', padding: 12, marginBottom: 16, border: '1px solid #ccc', borderRadius: 4 }} 
              required 
            />
            <input 
              name="password" 
              type="password" 
              placeholder="Password" 
              style={{ width: '100%', padding: 12, marginBottom: 16, border: '1px solid #ccc', borderRadius: 4 }} 
              required 
            />
            <button 
              type="submit" 
              disabled={loading}
              style={{ 
                width: '100%', 
                padding: 12, 
                background: '#667eea', 
                color: 'white', 
                border: 'none', 
                borderRadius: 4,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <p style={{ fontSize: 12, color: '#666' }}>Demo Credentials:</p>
            <p style={{ fontSize: 12, color: '#666' }}>Username: admin | Password: admin123</p>
            <p style={{ fontSize: 11, color: '#999', marginTop: 8 }}>
              Backend running on port 5001
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      {/* Sidebar */}
      <div style={{ position: 'fixed', left: 0, top: 0, width: 250, height: '100%', background: '#1f2937', color: 'white', overflowY: 'auto' }}>
        <div style={{ padding: 20, borderBottom: '1px solid #374151' }}>
          <h2 style={{ margin: 0 }}>SmartPark</h2>
          <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 5, marginBottom: 0 }}>
            Welcome, {localStorage.getItem('username') || 'User'}
          </p>
        </div>
        <nav>
          <button 
            onClick={() => setPage('dashboard')} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: 12, 
              background: page === 'dashboard' ? '#374151' : 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              transition: 'background 0.3s'
            }}
          >
            📊 Dashboard
          </button>
          <button 
            onClick={() => setPage('cars')} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: 12, 
              background: page === 'cars' ? '#374151' : 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              transition: 'background 0.3s'
            }}
          >
            🚗 Car Management
          </button>
          <button 
            onClick={() => setPage('slots')} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: 12, 
              background: page === 'slots' ? '#374151' : 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              transition: 'background 0.3s'
            }}
          >
            🅿️ Parking Slots
          </button>
          <button 
            onClick={() => setPage('records')} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: 12, 
              background: page === 'records' ? '#374151' : 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              transition: 'background 0.3s'
            }}
          >
            📝 Parking Records
          </button>
          <button 
            onClick={() => setPage('payments')} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: 12, 
              background: page === 'payments' ? '#374151' : 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              transition: 'background 0.3s'
            }}
          >
            💰 Payments
          </button>
          <button 
            onClick={() => setPage('reports')} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: 12, 
              background: page === 'reports' ? '#374151' : 'transparent', 
              border: 'none', 
              color: 'white', 
              cursor: 'pointer',
              transition: 'background 0.3s'
            }}
          >
            📈 Reports
          </button>
          <button 
            onClick={handleLogout} 
            style={{ 
              width: '100%', 
              textAlign: 'left', 
              padding: 12, 
              background: 'transparent', 
              border: 'none', 
              color: '#f87171', 
              cursor: 'pointer', 
              marginTop: 20,
              transition: 'background 0.3s'
            }}
          >
            🚪 Logout
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: 250, padding: 24 }}>
        {page === 'dashboard' && <Dashboard />}
        {page === 'cars' && <CarManagement />}
        {page === 'slots' && <ParkingSlotManagement />}
        {page === 'records' && <ParkingRecordManagement />}
        {page === 'payments' && <PaymentManagement />}
        {page === 'reports' && <Reports />}
      </div>
    </div>
  );
}

export default App;