import api from './axios'

export const getPosts = (params) => api.get('/blog', { params })
export const getPost = (id) => api.get(`/blog/${id}`)
export const createPost = (data) => api.post('/blog', data)
export const updatePost = (id, data) => api.put(`/blog/${id}`, data)
export const deletePost = (id) => api.delete(`/blog/${id}`)
