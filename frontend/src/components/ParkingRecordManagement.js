import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

function ParkingRecordManagement() {
  const [records, setRecords] = useState([]);
  const [cars, setCars] = useState([]);
  const [slots, setSlots] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    PlateNumber: '',
    SlotNumber: '',
    EntryTime: new Date().toISOString().slice(0, 16)
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchRecords(),
        fetchCars(),
        fetchSlots()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecords = async () => {
    try {
      const response = await axios.get(`${API_URL}/parking-records`);
      if (Array.isArray(response.data)) {
        setRecords(response.data);
      } else {
        setRecords([]);
      }
    } catch (error) {
      console.error('Error fetching records:', error);
      setRecords([]);
    }
  };

  const fetchCars = async () => {
    try {
      const response = await axios.get(`${API_URL}/cars`);
      console.log('Cars available:', response.data);
      if (Array.isArray(response.data)) {
        setCars(response.data);
      } else {
        setCars([]);
      }
    } catch (error) {
      console.error('Error fetching cars:', error);
      setCars([]);
    }
  };

  const fetchSlots = async () => {
    try {
      const response = await axios.get(`${API_URL}/available-slots`);
      console.log('Available slots:', response.data);
      if (Array.isArray(response.data)) {
        setSlots(response.data);
      } else {
        setSlots([]);
      }
    } catch (error) {
      console.error('Error fetching slots:', error);
      setSlots([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    // Validate data
    if (!formData.PlateNumber) {
      setError('Please select a car');
      setLoading(false);
      return;
    }
    
    if (!formData.SlotNumber) {
      setError('Please select a slot');
      setLoading(false);
      return;
    }
    
    if (!formData.EntryTime) {
      setError('Please select entry time');
      setLoading(false);
      return;
    }
    
    console.log('Submitting entry:', formData);
    
    try {
      const response = await axios.post(`${API_URL}/parking-records`, {
        PlateNumber: formData.PlateNumber,
        SlotNumber: formData.SlotNumber,
        EntryTime: formData.EntryTime
      });
      
      console.log('Entry recorded:', response.data);
      alert('Car entry recorded successfully!');
      
      // Reset form and refresh data
      setShowForm(false);
      await fetchAllData();
      setFormData({
        PlateNumber: '',
        SlotNumber: '',
        EntryTime: new Date().toISOString().slice(0, 16)
      });
      
    } catch (error) {
      console.error('Error recording entry:', error);
      console.error('Error response:', error.response);
      
      if (error.response) {
        setError(error.response.data?.message || 'Failed to record entry');
        alert(`Error: ${error.response.data?.message || 'Failed to record entry'}`);
      } else if (error.code === 'ERR_NETWORK') {
        setError('Cannot connect to backend. Make sure server is running on port 5001');
        alert('Cannot connect to backend. Please check if server is running.');
      } else {
        setError(error.message || 'An error occurred');
        alert(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExit = async (id) => {
    setLoading(true);
    try {
      const response = await axios.put(`${API_URL}/parking-records/${id}/exit`, {
        ExitTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
      });
      alert(`Exit processed. Amount to pay: ${response.data.amount} RWF`);
      await fetchAllData();
    } catch (error) {
      console.error('Error processing exit:', error);
      alert('Failed to process exit. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && records.length === 0 && cars.length === 0) {
    return <div style={{ textAlign: 'center', padding: 50 }}>Loading data...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1>Parking Records</h1>
        <button 
          onClick={() => setShowForm(!showForm)} 
          style={{ 
            padding: '10px 20px', 
            background: '#10b981', 
            color: 'white', 
            border: 'none', 
            borderRadius: 5, 
            cursor: 'pointer' 
          }}
        >
          {showForm ? 'Cancel' : 'Record Entry'}
        </button>
      </div>

      {showForm && (
        <div style={{ background: 'white', padding: 20, borderRadius: 8, marginBottom: 20 }}>
          <h2>Record Car Entry</h2>
          
          {error && (
            <div style={{ 
              background: '#fee2e2', 
              color: '#991b1b', 
              padding: 10, 
              borderRadius: 4, 
              marginBottom: 16 
            }}>
              {error}
            </div>
          )}
          
          {cars.length === 0 && (
            <div style={{ 
              background: '#fef3c7', 
              color: '#92400e', 
              padding: 10, 
              borderRadius: 4, 
              marginBottom: 16 
            }}>
              ⚠️ No cars registered. Please add a car in Car Management first.
            </div>
          )}
          
          {slots.length === 0 && (
            <div style={{ 
              background: '#fef3c7', 
              color: '#92400e', 
              padding: 10, 
              borderRadius: 4, 
              marginBottom: 16 
            }}>
              ⚠️ No available slots. Please add parking slots first.
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 15 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Select Car *</label>
              <select
                value={formData.PlateNumber}
                onChange={(e) => setFormData({ ...formData, PlateNumber: e.target.value })}
                style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
                required
                disabled={cars.length === 0}
              >
                <option value="">Select Car</option>
                {cars.map(car => (
                  <option key={car.CarID} value={car.PlateNumber}>
                    {car.PlateNumber} - {car.DriverName}
                  </option>
                ))}
              </select>
            </div>
            
            <div style={{ marginBottom: 15 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Select Available Slot *</label>
              <select
                value={formData.SlotNumber}
                onChange={(e) => setFormData({ ...formData, SlotNumber: e.target.value })}
                style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
                required
                disabled={slots.length === 0}
              >
                <option value="">Select Slot</option>
                {slots.map(slot => (
                  <option key={slot.SlotID} value={slot.SlotNumber}>
                    Slot {slot.SlotNumber} - {slot.SlotStatus}
                  </option>
                ))}
              </select>
            </div>
            
            <div style={{ marginBottom: 15 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Entry Time *</label>
              <input
                type="datetime-local"
                value={formData.EntryTime}
                onChange={(e) => setFormData({ ...formData, EntryTime: e.target.value })}
                style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
                required
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading || cars.length === 0 || slots.length === 0}
              style={{ 
                padding: '10px 20px', 
                background: '#3b82f6', 
                color: 'white', 
                border: 'none', 
                borderRadius: 5, 
                cursor: (loading || cars.length === 0 || slots.length === 0) ? 'not-allowed' : 'pointer',
                opacity: (loading || cars.length === 0 || slots.length === 0) ? 0.6 : 1
              }}
            >
              {loading ? 'Processing...' : 'Record Entry'}
            </button>
          </form>
        </div>
      )}

      {records.length === 0 ? (
        <div style={{ background: 'white', padding: 40, textAlign: 'center', borderRadius: 8 }}>
          <p>No parking records found.</p>
          {cars.length === 0 && (
            <p style={{ color: '#666', marginTop: 10 }}>
              👉 First, add a car in <strong>Car Management</strong>
            </p>
          )}
          {slots.length === 0 && (
            <p style={{ color: '#666', marginTop: 10 }}>
              👉 Then, add parking slots in <strong>Parking Slots</strong>
            </p>
          )}
          {cars.length > 0 && slots.length > 0 && (
            <p style={{ color: '#666', marginTop: 10 }}>
              👉 Click <strong>Record Entry</strong> to add a parking record
            </p>
          )}
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: 8, overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f0f0f0' }}>
              <tr>
                <th style={{ padding: 12, textAlign: 'left' }}>Plate Number</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Slot</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Entry Time</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Exit Time</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Duration</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Status</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.RecordID} style={{ borderTop: '1px solid #ddd' }}>
                  <td style={{ padding: 12 }}>{record.PlateNumber}</td>
                  <td style={{ padding: 12 }}>{record.SlotNumber}</td>
                  <td style={{ padding: 12 }}>{new Date(record.EntryTime).toLocaleString()}</td>
                  <td style={{ padding: 12 }}>{record.ExitTime ? new Date(record.ExitTime).toLocaleString() : '-'}</td>
                  <td style={{ padding: 12 }}>{record.Duration ? `${record.Duration} hrs` : '-'}</td>
                  <td style={{ padding: 12 }}>
                    <span style={{ 
                      padding: '4px 8px', 
                      borderRadius: 4, 
                      background: record.RecordStatus === 'Active' ? '#dcfce7' : '#f3f4f6',
                      color: record.RecordStatus === 'Active' ? '#166534' : '#374151'
                    }}>
                      {record.RecordStatus === 'Active' ? 'PARKED' : 'COMPLETED'}
                    </span>
                  </td>
                  <td style={{ padding: 12 }}>
                    {record.RecordStatus === 'Active' && (
                      <button 
                        onClick={() => handleExit(record.RecordID)} 
                        disabled={loading}
                        style={{ 
                          padding: '5px 10px', 
                          background: '#ef4444', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: 3, 
                          cursor: loading ? 'not-allowed' : 'pointer' 
                        }}
                      >
                        Exit & Bill
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ParkingRecordManagement;