import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

function ParkingSlotManagement() {
  const [slots, setSlots] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    SlotNumber: '',
    SlotStatus: 'Available'
  });

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/slots`);
      if (Array.isArray(response.data)) {
        setSlots(response.data);
      } else {
        setSlots([]);
      }
    } catch (error) {
      console.error('Error fetching slots:', error);
      alert('Failed to fetch slots. Make sure backend is running on port 5001');
      setSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingSlot) {
        await axios.put(`${API_URL}/slots/${editingSlot.SlotID}`, {
          SlotStatus: formData.SlotStatus
        });
        alert('Slot updated successfully');
      } else {
        await axios.post(`${API_URL}/slots`, {
          SlotNumber: formData.SlotNumber,
          SlotStatus: formData.SlotStatus
        });
        alert('Slot added successfully');
      }
      fetchSlots();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('Error:', error);
      alert('Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, slotNumber) => {
    if (window.confirm(`Delete slot ${slotNumber}?`)) {
      setLoading(true);
      try {
        await axios.delete(`${API_URL}/slots/${id}`);
        alert('Slot deleted successfully');
        fetchSlots();
      } catch (error) {
        alert('Failed to delete slot');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEdit = (slot) => {
    setEditingSlot(slot);
    setFormData({
      SlotNumber: slot.SlotNumber,
      SlotStatus: slot.SlotStatus
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingSlot(null);
    setFormData({
      SlotNumber: '',
      SlotStatus: 'Available'
    });
  };

  const getStatusColor = (status) => {
    if (!status) return { background: '#f3f4f6', color: '#374151' };
    switch(status.toLowerCase()) {
      case 'available': return { background: '#dcfce7', color: '#166534' };
      case 'occupied': return { background: '#fee2e2', color: '#991b1b' };
      case 'reserved': return { background: '#fef3c7', color: '#92400e' };
      default: return { background: '#f3f4f6', color: '#374151' };
    }
  };

  if (loading && slots.length === 0) {
    return <div style={{ textAlign: 'center', padding: 50 }}>Loading slots...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1>Parking Slot Management</h1>
        <button 
          onClick={() => setShowModal(true)} 
          style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}
        >
          Add Slot
        </button>
      </div>

      {slots.length === 0 ? (
        <div style={{ background: 'white', padding: 40, textAlign: 'center', borderRadius: 8 }}>
          <p>No parking slots available. Click "Add Slot" to create one.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 }}>
          {slots.map((slot) => (
            <div key={slot.SlotID} style={{ background: 'white', padding: 16, borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <h3 style={{ margin: 0 }}>Slot {slot.SlotNumber}</h3>
                <div>
                  <button
                    onClick={() => handleEdit(slot)}
                    style={{ marginRight: 8, padding: '4px 8px', background: '#eab308', border: 'none', borderRadius: 3, cursor: 'pointer' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(slot.SlotID, slot.SlotNumber)}
                    style={{ padding: '4px 8px', background: '#ef4444', color: 'white', border: 'none', borderRadius: 3, cursor: 'pointer' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <span style={{ padding: '4px 8px', borderRadius: 4, fontSize: 12, ...getStatusColor(slot.SlotStatus) }}>
                  {slot.SlotStatus ? slot.SlotStatus.toUpperCase() : 'UNKNOWN'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', 
          background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 
        }}>
          <div style={{ background: 'white', padding: 20, borderRadius: 8, width: 400 }}>
            <h2>{editingSlot ? 'Edit Slot' : 'Add New Slot'}</h2>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Slot Number (e.g., A1, B2)"
                value={formData.SlotNumber}
                onChange={(e) => setFormData({ ...formData, SlotNumber: e.target.value.toUpperCase() })}
                style={{ width: '100%', padding: 8, marginBottom: 10, border: '1px solid #ccc', borderRadius: 4 }}
                required
                disabled={editingSlot}
              />
              <select
                value={formData.SlotStatus}
                onChange={(e) => setFormData({ ...formData, SlotStatus: e.target.value })}
                style={{ width: '100%', padding: 8, marginBottom: 10, border: '1px solid #ccc', borderRadius: 4 }}
              >
                <option value="Available">Available</option>
                <option value="Occupied">Occupied</option>
                <option value="Reserved">Reserved</option>
              </select>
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
                  {editingSlot ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ParkingSlotManagement;