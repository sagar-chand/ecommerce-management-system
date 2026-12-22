import api from './axiosInstance'

export const createOrder = (payload) => api.post('/orders', payload)
export const getMyOrders = () => api.get('/orders/my')
export const getMyOrder = (id) => api.get(`/orders/my/${id}`)
