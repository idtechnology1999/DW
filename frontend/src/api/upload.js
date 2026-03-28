import api from './axios'

export const uploadFile = (file, type = 'general') => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', type)
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
