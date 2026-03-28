import api from './axios'

export const getSubscribers = () => api.get('/newsletter/subscribers')
export const sendNewsletter = (data) => api.post('/newsletter/send', data)
