import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://ecommerce-management-system-udg4.onrender.com/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  config.__slowTimer = window.setTimeout(() => {
    window.dispatchEvent(new CustomEvent('api-status', { detail: { slow: true } }))
  }, 4000)
  return config
})

api.interceptors.response.use(
  (response) => {
    window.clearTimeout(response.config.__slowTimer)
    window.dispatchEvent(new CustomEvent('api-status', { detail: { slow: false } }))
    return response
  },
  (error) => {
    window.clearTimeout(error.config?.__slowTimer)
    window.dispatchEvent(new CustomEvent('api-status', { detail: { slow: false } }))
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
    return Promise.reject(error)
  },
)

export default api
