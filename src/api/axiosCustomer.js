import axios from 'axios'

const axiosCustomer = axios.create({
  baseURL: '/api',
})

axiosCustomer.interceptors.request.use((config) => {
  const token = localStorage.getItem('customerToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosCustomer.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('customerToken')
      localStorage.removeItem('customerData')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default axiosCustomer
