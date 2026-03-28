import api from './axios'

// Cohort courses
export const getCohorts = (params) => api.get('/cohorts', { params })
export const getCohort = (id) => api.get(`/cohorts/${id}`)
export const createCohort = (data) => api.post('/cohorts', data)
export const updateCohort = (id, data) => api.put(`/cohorts/${id}`, data)
export const deleteCohort = (id) => api.delete(`/cohorts/${id}`)

// Contents
export const getCohortContents = (cohortId) => api.get(`/cohorts/${cohortId}/contents`)
export const createCohortContent = (cohortId, data) => api.post(`/cohorts/${cohortId}/contents`, data)
export const updateCohortContent = (id, data) => api.put(`/cohorts/contents/${id}`, data)
export const deleteCohortContent = (id) => api.delete(`/cohorts/contents/${id}`)

// FAQs
export const getCohortFaqs = (cohortId) => api.get(`/cohorts/${cohortId}/faqs`)
export const createCohortFaq = (cohortId, data) => api.post(`/cohorts/${cohortId}/faqs`, data)
export const updateCohortFaq = (id, data) => api.put(`/cohorts/faqs/${id}`, data)
export const deleteCohortFaq = (id) => api.delete(`/cohorts/faqs/${id}`)

// Testimonials
export const getCohortTestimonials = (cohortId) => api.get(`/cohorts/${cohortId}/testimonials`)
export const createCohortTestimonial = (cohortId, data) => api.post(`/cohorts/${cohortId}/testimonials`, data)
export const updateCohortTestimonial = (id, data) => api.put(`/cohorts/testimonials/${id}`, data)
export const deleteCohortTestimonial = (id) => api.delete(`/cohorts/testimonials/${id}`)

// Timelines
export const getCohortTimelines = (cohortId) => api.get(`/cohorts/${cohortId}/timelines`)
export const createCohortTimeline = (cohortId, data) => api.post(`/cohorts/${cohortId}/timelines`, data)
export const updateCohortTimeline = (id, data) => api.put(`/cohorts/timelines/${id}`, data)
export const deleteCohortTimeline = (id) => api.delete(`/cohorts/timelines/${id}`)

// All items across cohorts
export const getAllContents     = () => api.get('/cohorts/contents')
export const getAllFaqs         = () => api.get('/cohorts/faqs')
export const getAllTestimonials = () => api.get('/cohorts/testimonials')
export const getAllTimelines    = () => api.get('/cohorts/timelines')

// Brochure Requests
export const getBrochureRequests = (params) => api.get('/cohorts/brochure-requests', { params })

// Call Requests
export const getCallRequests = (params) => api.get('/cohorts/call-requests', { params })
