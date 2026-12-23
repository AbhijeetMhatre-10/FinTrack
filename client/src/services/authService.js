import API from './api'

export const signup = (data) => API.post('/auth/signup', data)
export const login = (data) => API.post('/auth/login', data)
export const getMe = (token) => API.get('/auth/me', token ? {
  headers: { Authorization: `Bearer ${token}` }
} : undefined)
export const updateProfile = (data) => API.put('/auth/profile', data)
export const changePassword = (data) => API.put('/auth/password', data)
export const getAccountStats = () => API.get('/auth/stats')
