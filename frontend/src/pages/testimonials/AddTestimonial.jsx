import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getTestimonial, createTestimonial, updateTestimonial } from '../../api/testimonials'
import FileUpload from '../../components/UI/FileUpload'
import { Spinner, PageLoader } from '../../components/UI/Loader'

export default function AddTestimonial() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [imageUrl, setImageUrl] = useState('')

  const { data: testimonialData, isLoading } = useQuery({
    queryKey: ['testimonial', id],
    queryFn: () => getTestimonial(id).then((r) => r.data?.data || r.data),
    enabled: isEdit,
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    if (testimonialData) {
      reset(testimonialData)
      setImageUrl(testimonialData.image || '')
    }
  }, [testimonialData, reset])

  const mutation = useMutation({
    mutationFn: (data) => isEdit ? updateTestimonial(id, data) : createTestimonial(data),
    onSuccess: () => {
      toast.success(isEdit ? 'Testimonial updated!' : 'Testimonial added!')
      queryClient.invalidateQueries({ queryKey: ['testimonials'] })
      navigate('/testimonials')
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  if (isLoading) return <PageLoader />

  return (
    <div style={{ maxWidth: '600px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">{isEdit ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit((d) => mutation.mutate({ ...d, image: imageUrl }))} noValidate>
            <div className="form-group">
              <label className="form-label required">Full Name</label>
              <input
                className={`form-control${errors.name ? ' error' : ''}`}
                placeholder="John Doe"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Course / Program</label>
              <input className="form-control" placeholder="e.g. Full Stack Development" {...register('course')} />
            </div>

            <div className="form-group">
              <label className="form-label required">Testimonial Comment</label>
              <textarea
                className={`form-control${errors.comment ? ' error' : ''}`}
                rows={5}
                placeholder="Write the testimonial..."
                {...register('comment', { required: 'Comment is required' })}
              />
              {errors.comment && <span className="form-error">{errors.comment.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Photo</label>
              <FileUpload type="testimonial" accept="image/*" currentUrl={imageUrl} onUploaded={setImageUrl} />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <Spinner size={16} /> : null}
                {mutation.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Testimonial'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/testimonials')}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
