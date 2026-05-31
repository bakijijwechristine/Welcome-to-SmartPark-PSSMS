import React, { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

function Reports() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/daily-report?date=${date}`);
      setReport(response.data);
      if (response.data.records.length === 0) {
        alert('No records found for this date');
      } else {
        alert(`Report generated! Total: ${response.data.total} RWF`);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: 20 }}>Reports</h1>
      
      <div style={{ background: 'white', padding: 20, borderRadius: 8, marginBottom: 20 }}>
        <h2>Daily Parking Report</h2>
        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
          />
          <button
            onClick={generateReport}
            disabled={loading}
            style={{ padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>

        {report && report.records && report.records.length > 0 && (
          <div style={{ overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: '#f0f0f0' }}>
                <tr>
                  <th style={{ padding: 12, textAlign: 'left' }}>Plate Number</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Driver</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Entry Time</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Exit Time</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Duration</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {report.records.map((record, idx) => (
                  <tr key={idx} style={{ borderTop: '1px solid #ddd' }}>
                    <td style={{ padding: 12 }}>{record.PlateNumber}</td>
                    <td style={{ padding: 12 }}>{record.DriverName || '-'}</td>
                    <td style={{ padding: 12 }}>{new Date(record.EntryTime).toLocaleString()}</td>
                    <td style={{ padding: 12 }}>{new Date(record.ExitTime).toLocaleString()}</td>
                    <td style={{ padding: 12 }}>{record.Duration} hrs</td>
                    <td style={{ padding: 12 }}>{record.AmountPaid} RWF</td>
                  </tr>
                ))}
              </tbody>
              <tfoot style={{ background: '#f0f0f0' }}>
                <tr style={{ borderTop: '1px solid #ddd' }}>
                  <td colSpan="5" style={{ padding: 12, textAlign: 'right', fontWeight: 'bold' }}>Total Revenue:</td>
                  <td style={{ padding: 12, fontWeight: 'bold' }}>{report.total} RWF</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {report && report.records && report.records.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
            No parking records found for {date}
          </div>
        )}
      </div>

      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: 20, borderRadius: 8, color: 'white' }}>
        <h3>💰 Parking Fee Information</h3>
        <p>Rate: <strong>500 RWF per hour</strong></p>
        <p>Minimum charge: 500 RWF (for parking under 1 hour)</p>
      </div>
    </div>
  );
}

export default Reports;