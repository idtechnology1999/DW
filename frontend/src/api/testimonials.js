import api from './axios'

export const getTestimonials = (params) => api.get('/testimonials', { params })
export const getTestimonial = (id) => api.get(`/testimonials/${id}`)
export const createTestimonial = (data) => api.post('/testimonials', data)
export const updateTestimonial = (id, data) => api.put(`/testimonials/${id}`, data)
export const deleteTestimonial = (id) => api.delete(`/testimonials/${id}`)
