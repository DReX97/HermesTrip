import axios from 'axios';

// Configure the backend API address
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
        (import.meta.env.PROD ? '/api' : 'http://127.0.0.1:8000')
});

export default api;
