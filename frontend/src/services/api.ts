import axios from 'axios';

const API_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => { //security checkpoint 
  const token = localStorage.getItem('token'); // store JWT token saved during login
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; //token exist it attach the header to the request
  }
  return config;
});

export const authAPI = {
  register: (email: string, full_name: string, password: string) =>
    api.post('/auth/register', { email, full_name, password }),
  
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
};

export const vpnAPI = {
  create: (reason: string, user_notes: string) =>
    api.post('/vpn', { reason, user_notes }),
  
  getMyRequests: () => api.get('/vpn'),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  
  getRequests: () => api.get('/admin/requests'),
  
  updateRequest: (email: string, request_id: string, status: string, admin_comment?: string) =>
    api.patch(`/admin/requests/${email}?request_id=${request_id}`, { status, admin_comment }),
};

export default api;