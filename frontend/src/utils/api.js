
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";


const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

//refresh token function
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) promise.reject(error);
    else promise.resolve(token);
  });
  failedQueue = [];
};


// Response interceptor
api.interceptors.response.use(
  (response) => response,
 async (error) => {
    const originalRequest = error.config;

    if ( (error.response?.status === 401 || error.response?.status === 403) && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject)=> {
          failedQueue.push({ resolve: (token)=>{
            originalRequest.headers.Authorization=`Bearer ${token}`;
            resolve(api(originalRequest));
          }, 
          reject:(err)=>reject(err),

           });
        })
      }
         isRefreshing = true;
         
      try {
        const response = await api.post('/api/auth/refresh-token', {}, { withCredentials: true });
        const newToken = response.data.accessToken;
        localStorage.setItem('token', newToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

        processQueue(null, newToken);
        isRefreshing = false;
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        isRefreshing = false;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/api/auth/signup', data),
  login: (data) => api.post('/api/auth/login', data),
  googleLogin: (credential) => api.post('/api/auth/google-login', {credential},
    {withCredentials: true}
  ),
};

export const astrologersAPI = {
  getAll: (params={}) => api.get('/astrologers', { params }),
  getById: (id) => api.get(`/astrologers/${id}`),
  updateStatus: (id, data) => api.patch(`/astrologers/${id}/status`, data)
};

export const chatAPI = {
  start: (data) => api.post('/chat/start', data),
  sendMessage: (chatId, message) => api.post(`/chat/${chatId}/message`, { message }),
  endChat: (chatId) => api.post(`/chat/${chatId}/end`),
  getHistory: () => api.get('/chat/history'),
  getChat: (chatId) => api.get(`/chat/${chatId}`),
  review: (chatId, data) => api.post(`/chat/${chatId}/review`, data)
};

export const bookingsAPI = {
  create: (data) => api.post('/bookings', data),
  getUserBookings: () => api.get('/bookings/my-bookings')
};

export const paymentsAPI = {
  createOrder: (amount) => api.post('/api/payments/create-order', { amount }),
  verifyPayment: (data) => api.post('/api/payments/verify', data),
  getTransactions: (params) => api.get('/api/payments/transactions', { params }),
  getWallet: () => api.get('/api/payments/wallet'),
  // Legacy endpoint - keeping for backward compatibility
  addToWallet: (amount) => api.post('/payments/add-wallet', { amount })
};
export const profileAPI = {
  updateProfile: (data) => api.put('/api/auth/profile', data)
};
// Change password and 2FA endpoints
profileAPI.changePassword = (data) => api.put('/api/auth/change-password', data);
profileAPI.toggleTwoFactor = (data) => api.put('/api/auth/2fa', data);
profileAPI.getTwoFactorSetup = () => api.get('/api/auth/2fa/setup');
profileAPI.verifyTwoFactor = (data) => api.post('/api/auth/2fa/verify', data);
profileAPI.disableTwoFactor = (data) => api.post('/api/auth/2fa/disable', data);
export const resetPasswordAPI = {
  requestReset: (data) => api.post('/api/auth/reset-code', data),
  verifyCode: (data) => api.post('/api/auth/verify-code', data),
  resetPassword: (data) => api.post('/api/auth/reset-password', data)
};

export const kundaliAPI = {
  getMyKundali: () => api.get('/api/kundali/my-kundali'),
  saveKundali: (data) => api.post('/api/kundali/save-kundali', data)
};

export const callsAPI = {
  start: (data) => api.post('/api/calls/start', data),
  queryRag: (callId, query) => api.post(`/api/calls/${callId}/rag`, { query }),
  end: (callId, data) => api.post(`/api/calls/${callId}/end`, data),
  getHistory: () => api.get('/api/calls/history')
};

export default api;