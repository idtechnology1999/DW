import api from './axios'

export const getCourses = (params) => api.get('/courses', { params })
export const getCourse = (id) => api.get(`/courses/${id}`)
export const createCourse = (data) => api.post('/courses', data)
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data)
export const deleteCourse = (id) => api.delete(`/courses/${id}`)

// Curriculum
export const getCurriculum = (id) => api.get(`/courses/${id}/curriculum`)
export const createSection = (courseId, data) => api.post(`/courses/${courseId}/sections`, data)
export const updateSection = (id, data) => api.put(`/sections/${id}`, data)
export const deleteSection = (id) => api.delete(`/sections/${id}`)
export const createLecture = (courseId, data) => api.post(`/courses/${courseId}/lectures`, data)
export const updateLecture = (id, data) => api.put(`/lectures/${id}`, data)
export const deleteLecture = (id) => api.delete(`/lectures/${id}`)

// Members
export const getCourseMembers = (id) => api.get(`/courses/${id}/members`)
export const addCourseMember = (id, data) => api.post(`/courses/${id}/members`, data)
