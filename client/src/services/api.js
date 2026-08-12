import axios from 'axios'

let unauthorizedHandler = null

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
})

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      if (unauthorizedHandler) unauthorizedHandler()
      else localStorage.removeItem('token')
    }
    return Promise.reject(err)
  }
)

export default api
