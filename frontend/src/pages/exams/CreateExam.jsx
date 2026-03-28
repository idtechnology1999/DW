import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { createExam, updateExam, getExam } from '../../api/exams'
import api from '../../api/axios'
import { Spinner, PageLoader } from '../../components/UI/Loader'

const getCourses = () => api.get('/courses?per_page=100').then(r => r.data?.data || [])

export default function CreateExam() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const qc = useQueryClient()

  const { data: examData, isLoading: examLoading } = useQuery({
    queryKey: ['exam', id],
    queryFn: () => getExam(id).then((r) => r.data?.data || r.data),
    enabled: isEdit,
  })

  const { data: courses = [] } = useQuery({
    queryKey: ['courses-list'],
    queryFn: getCourses,
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    if (examData) reset({
      course_id:   examData.course_id   || '',
      title:       examData.title       || '',
      description: examData.description || '',
      duration:    examData.duration    || '',
    })
  }, [examData, reset])

  const mutation = useMutation({
    mutationFn: (data) => isEdit ? updateExam(id, data) : createExam(data),
    onSuccess: () => {
      toast.success(isEdit ? 'Exam updated!' : 'Exam created!')
      qc.invalidateQueries({ queryKey: ['exams'] })
      navigate('/exams')
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to save exam'),
  })

  if (examLoading) return <PageLoader />

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">{isEdit ? 'Update Exam' : 'Create Exam'}</h2>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
            <div className="form-group">
              <label className="form-label required">Select Exam Course:</label>
              <select
                className={`form-control${errors.course_id ? ' error' : ''}`}
                {...register('course_id', { required: 'Please select a course' })}
              >
                <option value="">-- Select Course --</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              {errors.course_id && <span className="form-error">{errors.course_id.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label required">Course Title:</label>
              <input
                className={`form-control${errors.title ? ' error' : ''}`}
                placeholder="Exam title"
                {...register('title', { required: 'Title is required' })}
              />
              {errors.title && <span className="form-error">{errors.title.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label required">Description:</label>
              <textarea
                className={`form-control${errors.description ? ' error' : ''}`}
                rows={4}
                placeholder="Exam description"
                {...register('description', { required: 'Description is required' })}
              />
              {errors.description && <span className="form-error">{errors.description.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label required">Duration (minutes):</label>
              <input
                type="number"
                min="1"
                className={`form-control${errors.duration ? ' error' : ''}`}
                placeholder="e.g. 60"
                {...register('duration', { required: 'Duration is required', min: { value: 1, message: 'Must be at least 1' } })}
              />
              {errors.duration && <span className="form-error">{errors.duration.message}</span>}
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <Spinner size={16} /> : null}
                {mutation.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Exam'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/exams')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
