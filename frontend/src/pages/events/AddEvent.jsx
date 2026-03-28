import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getEvent, createEvent, updateEvent } from '../../api/events'
import FileUpload from '../../components/UI/FileUpload'
import { Spinner, PageLoader } from '../../components/UI/Loader'

const CATEGORIES = ['Workshop', 'Webinar', 'Conference', 'Bootcamp', 'Seminar', 'Networking', 'Competition', 'Other']

export default function AddEvent() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [imageUrl, setImageUrl] = useState('')

  const { data: eventData, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: () => getEvent(id).then((r) => r.data?.data || r.data),
    enabled: isEdit,
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { status: 1 },
  })

  useEffect(() => {
    if (eventData) {
      reset(eventData)
      setImageUrl(eventData.image || '')
    }
  }, [eventData, reset])

  const mutation = useMutation({
    mutationFn: (data) => isEdit ? updateEvent(id, data) : createEvent(data),
    onSuccess: () => {
      toast.success(isEdit ? 'Event updated!' : 'Event created!')
      queryClient.invalidateQueries({ queryKey: ['events'] })
      navigate('/events')
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to save event'),
  })

  if (isLoading) return <PageLoader />

  return (
    <div style={{ maxWidth: '720px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-title">{isEdit ? 'Edit Event' : 'Add Event'}</h2>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit((d) => mutation.mutate({ ...d, image: imageUrl }))} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label required">Event Name</label>
                <input
                  className={`form-control${errors.name ? ' error' : ''}`}
                  placeholder="Event name"
                  {...register('name', { required: 'Name is required' })}
                />
                {errors.name && <span className="form-error">{errors.name.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" {...register('category')}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Host / Organizer</label>
                <input className="form-control" placeholder="Host name" {...register('host')} />
              </div>

              <div className="form-group">
                <label className="form-label">Contact Email</label>
                <input type="email" className="form-control" placeholder="contact@example.com" {...register('email')} />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-control" placeholder="e.g. 08012345678" {...register('number')} />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={4} placeholder="Event description..." {...register('description')} />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Address / Location</label>
                <input className="form-control" placeholder="Event location or Online" {...register('address')} />
              </div>

              <div className="form-group">
                <label className="form-label">Event Date</label>
                <input type="datetime-local" className="form-control" {...register('date')} />
              </div>

              <div className="form-group">
                <label className="form-label">Capacity</label>
                <input type="number" min="0" className="form-control" placeholder="0 = unlimited" {...register('capacity')} />
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control" {...register('status')}>
                  <option value="1">Upcoming</option>
                  <option value="2">Happening</option>
                  <option value="3">Expired</option>
                </select>
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Event Image</label>
                <FileUpload type="event" accept="image/*" currentUrl={imageUrl} onUploaded={setImageUrl} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
                {mutation.isPending ? <Spinner size={16} /> : null}
                {mutation.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Event'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/events')}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
