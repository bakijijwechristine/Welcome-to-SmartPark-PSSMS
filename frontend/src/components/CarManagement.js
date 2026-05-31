import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Use port 5001
const API_URL = 'http://localhost:5001/api';

function CarManagement() {
  const [cars, setCars] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    PlateNumber: '',
    DriverName: '',
    PhoneNumber: ''
  });

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/cars`);
      console.log('Fetched cars:', response.data);
      if (Array.isArray(response.data)) {
        setCars(response.data);
      } else {
        setCars([]);
      }
    } catch (error) {
      console.error('Error fetching cars:', error);
      alert('Failed to fetch cars. Make sure backend is running on port 5001');
      setCars([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (editingCar) {
        await axios.put(`${API_URL}/cars/${editingCar.CarID}`, {
          DriverName: formData.DriverName,
          PhoneNumber: formData.PhoneNumber
        });
        alert('Car updated successfully');
      } else {
        await axios.post(`${API_URL}/cars`, {
          PlateNumber: formData.PlateNumber,
          DriverName: formData.DriverName,
          PhoneNumber: formData.PhoneNumber
        });
        alert('Car added successfully');
      }
      fetchCars();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Submit error:', error);
      alert(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, plateNumber) => {
    if (window.confirm(`Delete car ${plateNumber}?`)) {
      setLoading(true);
      try {
        await axios.delete(`${API_URL}/cars/${id}`);
        alert('Car deleted successfully');
        fetchCars();
      } catch (error) {
        alert('Failed to delete car');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEdit = (car) => {
    setEditingCar(car);
    setFormData({
      PlateNumber: car.PlateNumber,
      DriverName: car.DriverName,
      PhoneNumber: car.PhoneNumber
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingCar(null);
    setFormData({
      PlateNumber: '',
      DriverName: '',
      PhoneNumber: ''
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1>Car Management</h1>
        <button 
          onClick={() => setShowModal(true)} 
          style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}
        >
          Add Car
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 50 }}>Loading...</div>
      ) : cars.length === 0 ? (
        <div style={{ background: 'white', padding: 40, textAlign: 'center', borderRadius: 8 }}>
          <p>No cars registered yet. Click "Add Car" to get started.</p>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: 8, overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f0f0f0' }}>
              <tr>
                <th style={{ padding: 12, textAlign: 'left' }}>Plate Number</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Driver Name</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Phone Number</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => (
                <tr key={car.CarID} style={{ borderTop: '1px solid #ddd' }}>
                  <td style={{ padding: 12 }}>{car.PlateNumber}</td>
                  <td style={{ padding: 12 }}>{car.DriverName}</td>
                  <td style={{ padding: 12 }}>{car.PhoneNumber}</td>
                  <td style={{ padding: 12 }}>
                    <button
                      onClick={() => handleEdit(car)}
                      style={{ marginRight: 10, padding: '5px 10px', background: '#eab308', border: 'none', borderRadius: 3, cursor: 'pointer' }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(car.CarID, car.PlateNumber)}
                      style={{ padding: '5px 10px', background: '#ef4444', color: 'white', border: 'none', borderRadius: 3, cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', 
          background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 
        }}>
          <div style={{ background: 'white', padding: 20, borderRadius: 8, width: 400 }}>
            <h2>{editingCar ? 'Edit Car' : 'Add New Car'}</h2>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Plate Number (e.g., RAB123C)"
                value={formData.PlateNumber}
                onChange={(e) => setFormData({ ...formData, PlateNumber: e.target.value.toUpperCase() })}
                style={{ width: '100%', padding: 8, marginBottom: 10, border: '1px solid #ccc', borderRadius: 4 }}
                required
                disabled={editingCar}
              />
              <input
                type="text"
                placeholder="Driver Name"
                value={formData.DriverName}
                onChange={(e) => setFormData({ ...formData, DriverName: e.target.value })}
                style={{ width: '100%', padding: 8, marginBottom: 10, border: '1px solid #ccc', borderRadius: 4 }}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number (e.g., 0788123456)"
                value={formData.PhoneNumber}
                onChange={(e) => setFormData({ ...formData, PhoneNumber: e.target.value })}
                style={{ width: '100%', padding: 8, marginBottom: 10, border: '1px solid #ccc', borderRadius: 4 }}
                required
              />
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  style={{ padding: '8px 16px', background: '#9ca3af', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={{ padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                >
                  {loading ? 'Processing...' : (editingCar ? 'Update' : 'Save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CarManagement;