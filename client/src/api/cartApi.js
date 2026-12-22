import api from './axiosInstance'

export const getCart = () => api.get('/cart')
export const addCartItem = (payload) => api.post('/cart/items', payload)
export const updateCartItem = (productId, quantity) =>
  api.patch(`/cart/items/${productId}`, { quantity })
export const removeCartItem = (productId) => api.delete(`/cart/items/${productId}`)
export const clearCart = () => api.delete('/cart')
