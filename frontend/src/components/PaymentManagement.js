import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [completedRecords, setCompletedRecords] = useState([]);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    RecordID: '',
    PlateNumber: '',
    AmountPaid: '',
    PaymentMethod: 'Cash'
  });

  useEffect(() => {
    fetchPayments();
    fetchCompletedRecords();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await axios.get(`${API_URL}/payments`);
      if (Array.isArray(response.data)) {
        setPayments(response.data);
      } else {
        setPayments([]);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      setPayments([]);
    }
  };

  const fetchCompletedRecords = async () => {
    try {
      const response = await axios.get(`${API_URL}/parking-records`);
      const completed = response.data.filter(record => 
        record.Status === 'Completed' && record.Duration && record.Duration > 0
      );
      setCompletedRecords(completed);
      console.log('Completed records:', completed);
    } catch (error) {
      console.error('Error fetching records:', error);
      setCompletedRecords([]);
    }
  };

  const handleRecordSelect = async (recordId) => {
    try {
      const response = await axios.get(`${API_URL}/bill/${recordId}`);
      const bill = response.data;
      const amount = (bill.Duration || 1) * 500;
      setFormData({
        RecordID: recordId,
        PlateNumber: bill.PlateNumber,
        AmountPaid: amount,
        PaymentMethod: 'Cash'
      });
    } catch (error) {
      console.error('Error loading bill:', error);
      alert('Failed to load bill details');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await axios.post(`${API_URL}/payments`, {
        RecordID: formData.RecordID,
        PlateNumber: formData.PlateNumber,
        AmountPaid: formData.AmountPaid,
        PaymentMethod: formData.PaymentMethod
      });
      
      alert('Payment recorded successfully!');
      fetchPayments();
      fetchCompletedRecords();
      setShowPaymentForm(false);
      resetForm();
    } catch (error) {
      console.error('Error recording payment:', error);
      alert(error.response?.data?.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      RecordID: '',
      PlateNumber: '',
      AmountPaid: '',
      PaymentMethod: 'Cash'
    });
  };

  const printReceipt = (payment) => {
    const receiptWindow = window.open('', '_blank');
    receiptWindow.document.write(`
      <html>
        <head>
          <title>Payment Receipt - SmartPark</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .receipt { max-width: 400px; margin: 0 auto; border: 1px solid #ccc; padding: 20px; border-radius: 8px; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 10px; }
            .total { border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; font-weight: bold; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
            button { margin-top: 20px; padding: 10px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="header">
              <h2>SmartPark</h2>
              <p>Rubavu District, Western Province</p>
              <h3>Payment Receipt</h3>
            </div>
            <div class="row"><strong>Receipt No:</strong> <span>${payment.PaymentID}</span></div>
            <div class="row"><strong>Plate Number:</strong> <span>${payment.PlateNumber}</span></div>
            <div class="row"><strong>Amount Paid:</strong> <span>${payment.AmountPaid} RWF</span></div>
            <div class="row"><strong>Payment Date:</strong> <span>${new Date(payment.PaymentDate).toLocaleString()}</span></div>
            <div class="row"><strong>Payment Method:</strong> <span>${payment.PaymentMethod}</span></div>
            <div class="row total"><strong>Total Paid:</strong> <span>${payment.AmountPaid} RWF</span></div>
            <div class="footer">
              <p>Thank you for using SmartPark!</p>
              <p>Parking Fee: 500 RWF per hour</p>
            </div>
            <button onclick="window.print()">Print Receipt</button>
            <button onclick="window.close()" style="margin-left: 10px;">Close</button>
          </div>
        </body>
      </html>
    `);
    receiptWindow.document.close();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h1>Payment Management</h1>
        <button 
          onClick={() => setShowPaymentForm(!showPaymentForm)} 
          style={{ 
            padding: '10px 20px', 
            background: '#10b981', 
            color: 'white', 
            border: 'none', 
            borderRadius: 5, 
            cursor: 'pointer' 
          }}
        >
          {showPaymentForm ? 'Cancel' : '+ Record Payment'}
        </button>
      </div>

      {showPaymentForm && (
        <div style={{ background: 'white', padding: 20, borderRadius: 8, marginBottom: 20 }}>
          <h2>Record Payment</h2>
          
          {completedRecords.length === 0 && (
            <div style={{ 
              background: '#fef3c7', 
              color: '#92400e', 
              padding: 10, 
              borderRadius: 4, 
              marginBottom: 16 
            }}>
              ⚠️ No completed parking records found. 
              Please first:
              <ol style={{ marginTop: 8, marginLeft: 20 }}>
                <li>Add a car in Car Management</li>
                <li>Add a parking slot in Parking Slots</li>
                <li>Record a car entry in Parking Records</li>
                <li>Process exit to calculate fee</li>
              </ol>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 15 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Select Completed Parking *</label>
              <select
                onChange={(e) => handleRecordSelect(e.target.value)}
                style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
                required
                disabled={completedRecords.length === 0}
              >
                <option value="">Select a completed parking record</option>
                {completedRecords.map(record => {
                  const amount = (record.Duration || 1) * 500;
                  return (
                    <option key={record.RecordID} value={record.RecordID}>
                      {record.PlateNumber} - {record.Duration} hours - {amount} RWF
                    </option>
                  );
                })}
              </select>
            </div>
            
            <div style={{ marginBottom: 15 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Plate Number</label>
              <input
                type="text"
                value={formData.PlateNumber}
                readOnly
                style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4, background: '#f3f4f6' }}
              />
            </div>
            
            <div style={{ marginBottom: 15 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Amount to Pay (RWF)</label>
              <input
                type="number"
                value={formData.AmountPaid}
                readOnly
                style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4, background: '#f3f4f6' }}
              />
            </div>
            
            <div style={{ marginBottom: 15 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Payment Method *</label>
              <select
                value={formData.PaymentMethod}
                onChange={(e) => setFormData({ ...formData, PaymentMethod: e.target.value })}
                style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
                required
              >
                <option value="Cash">Cash</option>
                <option value="Mobile Money">Mobile Money</option>
                <option value="Card">Card</option>
              </select>
            </div>
            
            <button 
              type="submit" 
              disabled={loading || completedRecords.length === 0}
              style={{ 
                padding: '10px 20px', 
                background: '#3b82f6', 
                color: 'white', 
                border: 'none', 
                borderRadius: 5, 
                cursor: (loading || completedRecords.length === 0) ? 'not-allowed' : 'pointer',
                opacity: (loading || completedRecords.length === 0) ? 0.6 : 1
              }}
            >
              {loading ? 'Processing...' : 'Record Payment'}
            </button>
          </form>
        </div>
      )}

      {payments.length === 0 ? (
        <div style={{ background: 'white', padding: 40, textAlign: 'center', borderRadius: 8 }}>
          <p>No payments recorded yet.</p>
          {completedRecords.length > 0 ? (
            <p style={{ color: '#666', marginTop: 10 }}>
              👉 Click <strong>Record Payment</strong> above to add a payment
            </p>
          ) : (
            <div style={{ marginTop: 10 }}>
              <p style={{ color: '#666' }}>To record a payment, first:</p>
              <ol style={{ textAlign: 'left', display: 'inline-block', marginTop: 10 }}>
                <li>Go to <strong>Car Management</strong> - Add a car</li>
                <li>Go to <strong>Parking Slots</strong> - Add a slot</li>
                <li>Go to <strong>Parking Records</strong> - Record entry & process exit</li>
                <li>Then come back here to record payment</li>
              </ol>
            </div>
          )}
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: 8, overflow: 'auto' }}>
          <h3 style={{ padding: 16, margin: 0, borderBottom: '1px solid #ddd' }}>Payment History</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f0f0f0' }}>
              <tr>
                <th style={{ padding: 12, textAlign: 'left' }}>Receipt ID</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Plate Number</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Amount Paid</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Payment Date</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Method</th>
                <th style={{ padding: 12, textAlign: 'left' }}>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.PaymentID} style={{ borderTop: '1px solid #ddd' }}>
                  <td style={{ padding: 12 }}>#{payment.PaymentID}</td>
                  <td style={{ padding: 12 }}>{payment.PlateNumber}</td>
                  <td style={{ padding: 12, fontWeight: 'bold', color: '#10b981' }}>{payment.AmountPaid} RWF</td>
                  <td style={{ padding: 12 }}>{new Date(payment.PaymentDate).toLocaleString()}</td>
                  <td style={{ padding: 12 }}>{payment.PaymentMethod}</td>
                  <td style={{ padding: 12 }}>
                    <button
                      onClick={() => printReceipt(payment)}
                      style={{ 
                        padding: '5px 10px', 
                        background: '#3b82f6', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: 3, 
                        cursor: 'pointer' 
                      }}
                    >
                      Print Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot style={{ background: '#f0f0f0' }}>
              <tr style={{ borderTop: '1px solid #ddd' }}>
                <td colSpan="2" style={{ padding: 12, textAlign: 'right', fontWeight: 'bold' }}>Total Revenue:</td>
                <td colSpan="4" style={{ padding: 12, fontWeight: 'bold', color: '#10b981' }}>
                  {payments.reduce((sum, p) => sum + parseFloat(p.AmountPaid), 0)} RWF
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      
      <div style={{ marginTop: 20, background: '#e0e7ff', padding: 16, borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 8px 0' }}>💰 Payment Information</h4>
        <p style={{ margin: 0, fontSize: 14 }}>
          • Parking Fee: <strong>500 RWF per hour</strong><br />
          • Minimum charge: 500 RWF (for parking under 1 hour)<br />
          • Accepted payment methods: Cash, Mobile Money, Card
        </p>
      </div>
    </div>
  );
}

export default PaymentManagement;