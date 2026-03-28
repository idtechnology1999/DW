import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Plus } from 'lucide-react'
import { getCohorts, createCohort, updateCohort, deleteCohort } from '../../api/cohorts'
import Modal from '../../components/UI/Modal'
import SearchInput from '../../components/UI/SearchInput'
import { Spinner } from '../../components/UI/Loader'

const IMG_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost/DW/uploads/cohort-courses/images/'
  : '/uploads/cohort-courses/images/'

export default function CohortCourses() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [modal, setModal]   = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['cohorts', { search }],
    queryFn: () => getCohorts({ search, per_page: 100 }).then((r) => r.data),
  })

  const cohorts = data?.data || []

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['cohorts'] })

  const createMutation = useMutation({
    mutationFn: (d) => createCohort(d),
    onSuccess: () => { toast.success('Cohort course created'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => updateCohort(id, d),
    onSuccess: () => { toast.success('Cohort course updated'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }) => updateCohort(id, { status }),
    onSuccess: () => { toast.success('Status updated'); invalidate() },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCohort(id),
    onSuccess: () => { toast.success('Cohort deleted'); invalidate(); setDeleteTarget(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const filtered = search
    ? cohorts.filter((c) => c.title?.toLowerCase().includes(search.toLowerCase()))
    : cohorts

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Cohort Courses</h2>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ mode: 'add' })}>
          <Plus size={16} /> Add Cohort Course
        </button>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <SearchInput value={search} onChange={setSearch} placeholder="Search all Cohort courses..." />
        </div>
      </div>

      {isLoading ? (
        <div className="card"><div className="empty-state"><Spinner size={28} /></div></div>
      ) : filtered.length === 0 ? (
        <div className="card"><div className="empty-state"><p>There are no Cohort Courses yet.</p></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filtered.map((course) => (
            <div key={course.id} className="card">
              <div className="card-body">
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>

                  {/* Image */}
                  <div style={{ flexShrink: 0 }}>
                    <img
                      src={`${IMG_BASE}${course.image}`}
                      alt={course.title}
                      style={{ width: 100, height: 80, objectFit: 'cover', borderRadius: '8px', background: 'var(--color-border)' }}
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <h4 style={{ fontWeight: 700, fontSize: '16px', marginBottom: '10px' }}>{course.title}</h4>

                    {/* Stats row */}
                    <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '14px', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Duration</div>
                        <div style={{ fontWeight: 600, fontSize: '13px' }}>{course.duration || '—'}</div>
                      </div>
                      <span className={`badge badge-${course.status == 1 ? 'success' : 'danger'}`}>
                        {course.status == 1 ? 'Active' : 'Inactive'}
                      </span>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Schedule</div>
                        <div style={{ fontWeight: 600, fontSize: '13px' }}>{course.schedule || '—'}</div>
                      </div>
                    </div>

                    {/* Sub-page buttons */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      <Link to={`/cohorts/${course.id}?tab=contents`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '5px 12px' }}>
                        Course Contents
                      </Link>
                      <Link to={`/cohorts/${course.id}?tab=faqs`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '5px 12px' }}>
                        Course FAQs
                      </Link>
                      <Link to={`/cohorts/${course.id}?tab=timelines`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '5px 12px' }}>
                        Course Timelines
                      </Link>
                      <Link to={`/cohorts/${course.id}?tab=testimonials`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '5px 12px' }}>
                        Testimonials
                      </Link>
                    </div>

                    {/* Edit / Activate-Deactivate */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-primary"
                        style={{ fontSize: '12px', padding: '5px 12px' }}
                        onClick={() => setModal({ mode: 'edit', data: course })}
                      >
                        Edit Course
                      </button>
                      <button
                        className={`btn btn-${course.status == 1 ? 'danger' : 'success'}`}
                        style={{ fontSize: '12px', padding: '5px 12px' }}
                        disabled={toggleMutation.isPending}
                        onClick={() => {
                          if (course.status == 1) {
                            if (window.confirm('Are you sure you want to deactivate this course?'))
                              toggleMutation.mutate({ id: course.id, status: 0 })
                          } else {
                            toggleMutation.mutate({ id: course.id, status: 1 })
                          }
                        }}
                      >
                        {course.status == 1 ? 'Deactivate Course' : 'Activate Course'}
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '5px 12px' }}
                        onClick={() => setDeleteTarget(course)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>

                {/* Course slug link */}
                {course.course_slug && (
                  <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="text"
                      readOnly
                      value={`https://digitalworldtech.academy/courses/${course.course_slug}`}
                      style={{ flex: 1, fontSize: '12px', color: 'var(--color-text-muted)', background: 'var(--color-bg-subtle)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: '4px 8px' }}
                    />
                    <button
                      className="btn btn-secondary"
                      style={{ fontSize: '12px', padding: '4px 10px' }}
                      onClick={() => { navigator.clipboard.writeText(`https://digitalworldtech.academy/courses/${course.course_slug}`); toast.success('Copied!') }}
                    >
                      Copy
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <CohortModal
        isOpen={!!modal}
        mode={modal?.mode}
        data={modal?.data}
        onClose={() => setModal(null)}
        onSubmit={(d) => {
          if (modal?.mode === 'edit') updateMutation.mutate({ id: modal.data.id, ...d })
          else createMutation.mutate(d)
        }}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Cohort Course" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </button>
        </>}
      >
        <p>Delete <strong>{deleteTarget?.title}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  )
}

function CohortModal({ isOpen, mode, data, onClose, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm()

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'edit' ? 'Edit Cohort Course' : 'Add Cohort Course'} size="lg"
      footer={<>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" form="cohort-form" type="submit" disabled={loading}>
          {loading ? <Spinner size={14} /> : null} {mode === 'edit' ? 'Save Changes' : 'Create'}
        </button>
      </>}
    >
      <form id="cohort-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label required">Course Title</label>
            <input className={`form-control${errors.title ? ' error' : ''}`} defaultValue={data?.title || ''}
              {...register('title', { required: 'Title is required' })} />
            {errors.title && <span className="form-error">{errors.title.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Course Name</label>
            <input className="form-control" defaultValue={data?.course_name || ''} {...register('course_name')} />
          </div>

          <div className="form-group">
            <label className="form-label">Course Slug</label>
            <input className="form-control" placeholder="e.g. data-analysis" defaultValue={data?.course_slug || ''} {...register('course_slug')} />
          </div>

          <div className="form-group">
            <label className="form-label">Schedule</label>
            <input className="form-control" placeholder="e.g. Weekdays, Weekends" defaultValue={data?.schedule || ''} {...register('schedule')} />
          </div>

          <div className="form-group">
            <label className="form-label">Duration</label>
            <input className="form-control" placeholder="e.g. 3 Months" defaultValue={data?.duration || ''} {...register('duration')} />
          </div>

          <div className="form-group">
            <label className="form-label">Flexibility</label>
            <input className="form-control" placeholder="e.g. Full-time, Part-time" defaultValue={data?.flexibility || ''} {...register('flexibility')} />
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" defaultValue={data?.status ?? 0} {...register('status')}>
              <option value={1}>Active</option>
              <option value={0}>Not Active</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Banner Title</label>
            <input className="form-control" defaultValue={data?.banner_title || ''} {...register('banner_title')} />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={3} defaultValue={data?.description || ''} {...register('description')} />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Banner Text</label>
            <textarea className="form-control" rows={2} defaultValue={data?.banner_text || ''} {...register('banner_text')} />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Benefits</label>
            <textarea className="form-control" rows={2} defaultValue={data?.benefits || ''} {...register('benefits')} />
          </div>

          <div className="form-group">
            <label className="form-label">Course Image (filename)</label>
            <input className="form-control" placeholder="image.jpg" defaultValue={data?.image || ''} {...register('image')} />
          </div>

          <div className="form-group">
            <label className="form-label">Thumbnail (filename)</label>
            <input className="form-control" placeholder="thumb.jpg" defaultValue={data?.course_thumbnail || ''} {...register('course_thumbnail')} />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Brochure (link or filename)</label>
            <input className="form-control" defaultValue={data?.brochure || ''} {...register('brochure')} />
          </div>

          <div className="form-group">
            <label className="form-label">Intro Video URL</label>
            <input className="form-control" defaultValue={data?.course_video_intro || ''} {...register('course_video_intro')} />
          </div>

          <div className="form-group">
            <label className="form-label">Practical Video URL</label>
            <input className="form-control" defaultValue={data?.course_video_practical || ''} {...register('course_video_practical')} />
          </div>

        </div>
      </form>
    </Modal>
  )
}
