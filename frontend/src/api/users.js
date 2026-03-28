import api from './axios'

// Users
export const getUsers = (params) => api.get('/users', { params })
export const getUser = (id) => api.get(`/users/${id}`)
export const createUser = (data) => api.post('/users', data)
export const updateUser = (id, data) => api.put(`/users/${id}`, data)
export const deleteUser = (id) => api.delete(`/users/${id}`)

// Roles
export const getRoles = () => api.get('/roles')
export const getRole = (id) => api.get(`/roles/${id}`)
export const createRole = (data) => api.post('/roles', data)
export const updateRole = (id, data) => api.put(`/roles/${id}`, data)
export const deleteRole = (id) => api.delete(`/roles/${id}`)
export const getRoleFeatures = (id) => api.get(`/roles/${id}/features`)
export const setRoleFeatures = (id, data) => api.post(`/roles/${id}/features`, data)

// Features
export const getFeatures = () => api.get('/features')
export const createFeature = (data) => api.post('/features', data)
export const updateFeature = (id, data) => api.put(`/features/${id}`, data)
export const deleteFeature = (id) => api.delete(`/features/${id}`)

// API Keys
export const getApiKeys = () => api.get('/api-keys')
export const createApiKey = (data) => api.post('/api-keys', data)
export const deleteApiKey = (id) => api.delete(`/api-keys/${id}`)
