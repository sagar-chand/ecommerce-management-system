import api from './axiosInstance'

export const getAdminProducts = (params) => api.get('/products', { params: { ...params, limit: 100 } })
export const getAdminCategories = () => api.get('/categories')
export const createAdminProduct = (product) => api.post('/products', product)
export const updateAdminProduct = (id, product) => api.put(`/products/${id}`, product)
export const deleteAdminProduct = (id) => api.delete(`/products/${id}`)
export const getAdminOrders = () => api.get('/orders')
export const updateAdminOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status })
