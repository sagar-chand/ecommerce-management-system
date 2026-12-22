import api from './axiosInstance'

export const getAdminProducts = (params) => api.get('/products', { params: { ...params, limit: 100 } })
export const getAdminCategories = () => api.get('/categories')
export const getAdminOrders = () => api.get('/orders')
export const updateAdminOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status })
