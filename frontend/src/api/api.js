import axios from 'axios';

// Configure the backend API address
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
        (import.meta.env.PROD ? '/api' : 'http://127.0.0.1:8000')
});

// Prevent stale cached API responses in production
api.interceptors.request.use(config => {
    if (import.meta.env.PROD && config.method === 'get') {
        config.params = {
            ...config.params,
            _t: Date.now()
        };
    }

    return config;
});

export default api;
