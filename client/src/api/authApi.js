import api from './axiosInstance'

export const registerRequest = (payload) => api.post('/auth/register', payload)
export const loginRequest = (payload) => api.post('/auth/login', payload)
export const getCurrentUser = () => api.get('/auth/me')
