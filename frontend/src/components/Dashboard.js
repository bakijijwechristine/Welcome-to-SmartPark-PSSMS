import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

function Dashboard() {
  const [stats, setStats] = useState({ 
    totalCars: 0, 
    totalSlots: 0, 
    availableSlots: 0, 
    activeParking: 0 
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const cars = await axios.get(`${API_URL}/cars`);
      const slots = await axios.get(`${API_URL}/slots`);
      const available = await axios.get(`${API_URL}/available-slots`);
      const records = await axios.get(`${API_URL}/parking-records`);
      
      const activeRecords = Array.isArray(records.data) 
        ? records.data.filter(r => r.RecordStatus === 'Active') 
        : [];
      
      setStats({
        totalCars: Array.isArray(cars.data) ? cars.data.length : 0,
        totalSlots: Array.isArray(slots.data) ? slots.data.length : 0,
        availableSlots: Array.isArray(available.data) ? available.data.length : 0,
        activeParking: activeRecords.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 50 }}>Loading dashboard...</div>;
  }

  return (
    <div>
      <h1 style={{ marginBottom: 20 }}>Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 20 }}>
        <div style={{ background: 'white', padding: 20, borderRadius: 8, borderLeft: '4px solid #3b82f6', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <p style={{ color: '#6b7280', marginBottom: 8 }}>Total Cars</p>
          <p style={{ fontSize: 30, fontWeight: 'bold', margin: 0, color: '#3b82f6' }}>{stats.totalCars}</p>
        </div>
        <div style={{ background: 'white', padding: 20, borderRadius: 8, borderLeft: '4px solid #10b981', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <p style={{ color: '#6b7280', marginBottom: 8 }}>Total Slots</p>
          <p style={{ fontSize: 30, fontWeight: 'bold', margin: 0, color: '#10b981' }}>{stats.totalSlots}</p>
        </div>
        <div style={{ background: 'white', padding: 20, borderRadius: 8, borderLeft: '4px solid #f59e0b', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <p style={{ color: '#6b7280', marginBottom: 8 }}>Available Slots</p>
          <p style={{ fontSize: 30, fontWeight: 'bold', margin: 0, color: '#f59e0b' }}>{stats.availableSlots}</p>
        </div>
        <div style={{ background: 'white', padding: 20, borderRadius: 8, borderLeft: '4px solid #8b5cf6', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <p style={{ color: '#6b7280', marginBottom: 8 }}>Active Parking</p>
          <p style={{ fontSize: 30, fontWeight: 'bold', margin: 0, color: '#8b5cf6' }}>{stats.activeParking}</p>
        </div>
      </div>

      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: 20, borderRadius: 8, color: 'white' }}>
        <h2 style={{ marginBottom: 10 }}>Welcome to SmartPark PSSMS</h2>
        <p>Rubavu District, Western Province, Rwanda</p>
        <p>💰 Parking fee: <strong>500 RWF per hour</strong></p>
        <p>⏱️ Minimum charge: 500 RWF (for parking under 1 hour)</p>
      </div>
    </div>
  );
}

export default Dashboard;