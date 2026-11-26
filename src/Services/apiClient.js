import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || `http://${window.location.hostname}:8080`;

// 1. Create a custom Axios instance with your Spring Boot base URL
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

// 2. REQUEST INTERCEPTOR: Automatically attach the token before every request leaves
apiClient.interceptors.request.use(
  (config) => {
    // Grab the stored Google token
    const googleToken = localStorage.getItem('google_id_token');

    // If the token exists, attach it to the Authorization header
    if (googleToken) {
      config.headers.Authorization = `Bearer ${googleToken}`;
    }

    return config;
  },
  (error) => {
    // If request setup fails, reject immediately
    return Promise.reject(error);
  }
);

// 3. RESPONSE INTERCEPTOR (Bonus Pro-Tip): Automatically handle expired/invalid tokens!
apiClient.interceptors.response.use(
  (response) => {
    // If the backend returns 200 OK, just pass the data through
    return response;
  },
  (error) => {
    const originalRequest = error.config;
    if (originalRequest.url.includes('/verifyToken')) {
      return Promise.reject(error);
    }
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.warn("Session invalid or access denied. Redirecting to login...");

      localStorage.removeItem("google_id_token");
      localStorage.removeItem("userName");
      localStorage.removeItem("userRole");
      localStorage.removeItem("userEmail");
      window.location.href = '/?expired=true';
    }
    return Promise.reject(error);
  }
);

export default apiClient;