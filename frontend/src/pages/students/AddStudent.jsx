import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { createStudent } from '../../api/students'
import { Spinner } from '../../components/UI/Loader'

export default function AddStudent() {
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm()

  const mutation = useMutation({
    mutationFn: (data) => createStudent(data),
    onSuccess: (res) => {
      const name = res.data?.data?.username || 'Student'
      toast.success(`${name}'s account created successfully!`)
      navigate('/students')
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to add student'),
  })

  return (
    <div style={{ maxWidth: '600px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">Create Student Account</h2>
          <p className="page-subtitle">Create account for a physical student</p>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit((d) => mutation.mutate(d))} noValidate>
            <div className="form-group">
              <label className="form-label required">Student Name:</label>
              <input
                className={`form-control${errors.username ? ' error' : ''}`}
                placeholder="Full name"
                {...register('username', { required: 'Student name is required' })}
              />
              {errors.username && <span className="form-error">{errors.username.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label required">Student Email:</label>
              <input
                type="email"
                className={`form-control${errors.email ? ' error' : ''}`}
                placeholder="student@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
                })}
              />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <Spinner size={16} /> : null}
                {mutation.isPending ? 'Adding...' : 'Add Student'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/students')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
