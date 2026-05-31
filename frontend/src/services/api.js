// frontend-project/src/services/api.js - CREATE THIS FILE
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Add response interceptor for error handling
api.interceptors.response.use(
    response => response,
    error => {
        console.error('API Error:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.error('❌ Backend server is not running!');
            alert('Please start the backend server with: node server.js');
        }
        return Promise.reject(error);
    }
);

export default api;