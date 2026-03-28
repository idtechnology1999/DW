import api from './axios'

export const getExams = (params) => api.get('/exams', { params })
export const getExam = (id) => api.get(`/exams/${id}`)
export const createExam = (data) => api.post('/exams', data)
export const updateExam = (id, data) => api.put(`/exams/${id}`, data)
export const deleteExam = (id) => api.delete(`/exams/${id}`)
export const activateExam = (id) => api.post(`/exams/${id}/activate`)
export const deactivateExam = (id) => api.post(`/exams/${id}/deactivate`)

// Questions
export const getQuestions = (examId) => api.get(`/exams/${examId}/questions`)
export const addQuestion = (examId, data) => api.post(`/exams/${examId}/questions`, data)
export const updateQuestion = (id, data) => api.put(`/exams/questions/${id}`, data)
export const deleteQuestion = (id) => api.delete(`/exams/questions/${id}`)

// Results
export const getResults = (examId) => api.get(`/exams/${examId}/results`)
export const deleteResult = (id) => api.delete(`/results/${id}`)
export const getLeaderboard = (examId) => api.get(`/exams/${examId}/leaderboard`)
export const getStats = (examId) => api.get(`/exams/${examId}/stats`)
