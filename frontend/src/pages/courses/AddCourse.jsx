import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { createCourse } from '../../api/courses'
import FileUpload from '../../components/UI/FileUpload'
import { Spinner } from '../../components/UI/Loader'
import { useState } from 'react'

const CATEGORIES = ['Web Development', 'Mobile Development', 'UI/UX Design', 'Data Science', 'Cybersecurity', 'Cloud Computing', 'DevOps', 'Digital Marketing', 'Business', 'Other']

export default function AddCourse() {
  const navigate = useNavigate()
  const [imageUrl, setImageUrl] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue } = useForm({
    defaultValues: { status: 'active' },
  })

  const mutation = useMutation({
    mutationFn: (data) => createCourse(data),
    onSuccess: () => {
      toast.success('Course created successfully!')
      navigate('/courses')
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to create course')
    },
  })

  const onSubmit = (data) => {
    mutation.mutate({ ...data, image: imageUrl })
  }

  return (
    <div style={{ maxWidth: '760px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">Add New Course</h2>
          <p className="page-subtitle">Fill in the details to create a new course</p>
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
                  placeholder="e.g. Full Stack Web Development"
                  {...register('title', { required: 'Title is required' })}
                />
                {errors.title && <span className="form-error">{errors.title.message}</span>}
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Course description..."
                  {...register('description')}
                />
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
                <input
                  className="form-control"
                  placeholder="Instructor name"
                  {...register('teacher')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Price (NGN)</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  placeholder="0"
                  {...register('amount')}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control" {...register('status')}>
                  <option value="Active">Active</option>
                  <option value="Not Active">Not Active</option>
                </select>
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Course Image</label>
                <FileUpload
                  type="course"
                  accept="image/*"
                  label="Upload course thumbnail"
                  onUploaded={(url) => setImageUrl(url)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <Spinner size={16} /> : null}
                {mutation.isPending ? 'Creating...' : 'Create Course'}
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
