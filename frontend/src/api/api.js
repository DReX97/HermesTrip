import axios from 'axios';

// Configure the connection to the backend API
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
});

export default api;
