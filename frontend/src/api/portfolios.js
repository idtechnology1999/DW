import api from './axios'

export const getPortfolios = (params) => api.get('/portfolios', { params })
export const updatePortfolio = (id, data) => api.put(`/portfolios/${id}`, data)
