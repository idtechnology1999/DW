import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getCourse, updateCourse } from '../../api/courses'
import FileUpload from '../../components/UI/FileUpload'
import { Spinner, PageLoader } from '../../components/UI/Loader'

const CATEGORIES = ['Web Development', 'Mobile Development', 'UI/UX Design', 'Data Science', 'Cybersecurity', 'Cloud Computing', 'DevOps', 'Digital Marketing', 'Business', 'Other']

export default function EditCourse() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [imageUrl, setImageUrl] = useState('')

  const { data: courseData, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: () => getCourse(id).then((r) => r.data?.data || r.data),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    if (courseData) {
      reset(courseData)
      setImageUrl(courseData.image || '')
    }
  }, [courseData, reset])

  const mutation = useMutation({
    mutationFn: (data) => updateCourse(id, data),
    onSuccess: () => {
      toast.success('Course updated successfully!')
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      navigate('/courses')
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to update course')
    },
  })

  if (isLoading) return <PageLoader />

  const onSubmit = (data) => {
    mutation.mutate({ ...data, image: imageUrl })
  }

  return (
    <div style={{ maxWidth: '760px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">Edit Course</h2>
          <p className="page-subtitle">Update course details</p>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label required">Course Title</label>
                <input
                  className={`form-control${errors.title ? ' error' : ''}`}
                  {...register('title', { required: 'Title is required' })}
                />
                {errors.title && <span className="form-error">{errors.title.message}</span>}
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={4} {...register('description')} />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" {...register('category')}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Instructor / Teacher</label>
                <input className="form-control" {...register('teacher')} />
              </div>

              <div className="form-group">
                <label className="form-label">Price (NGN)</label>
                <input type="number" min="0" className="form-control" {...register('amount')} />
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control" {...register('status')}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Duration</label>
                <input className="form-control" placeholder="e.g. 8 weeks" {...register('duration')} />
              </div>

              <div className="form-group">
                <label className="form-label">Level</label>
                <select className="form-control" {...register('level')}>
                  <option value="">Select level</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Course Image</label>
                <FileUpload
                  type="course"
                  accept="image/*"
                  label="Upload course thumbnail"
                  currentUrl={imageUrl}
                  onUploaded={(url) => setImageUrl(url)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <Spinner size={16} /> : null}
                {mutation.isPending ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/courses')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
