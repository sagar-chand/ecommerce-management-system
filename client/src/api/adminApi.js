import api from './axiosInstance'

export const getDashboardStats = () => api.get('/admin/stats')
export const getCustomers = () => api.get('/admin/customers')
export const updateCustomerStatus = (id, isActive) =>
  api.patch(`/admin/customers/${id}/status`, { isActive })
export const updateInventory = (id, stock) =>
  api.patch(`/admin/products/${id}/inventory`, { stock })
