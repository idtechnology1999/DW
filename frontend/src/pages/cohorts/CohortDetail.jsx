import { useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react'
import {
  getCohort,
  getCohortContents, createCohortContent, updateCohortContent, deleteCohortContent,
  getCohortFaqs, createCohortFaq, updateCohortFaq, deleteCohortFaq,
  getCohortTestimonials, createCohortTestimonial, updateCohortTestimonial, deleteCohortTestimonial,
  getCohortTimelines, createCohortTimeline, updateCohortTimeline, deleteCohortTimeline,
} from '../../api/cohorts'
import Modal from '../../components/UI/Modal'
import { Spinner, PageLoader } from '../../components/UI/Loader'

const IMG_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost/DW/uploads/cohort-courses/images/'
  : '/uploads/cohort-courses/images/'

const TABS = ['Contents', 'FAQs', 'Testimonials', 'Timelines']

export default function CohortDetail() {
  const { id: cohortId } = useParams()
  const [searchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const initialTab = tabParam === 'faqs' ? 'FAQs'
    : tabParam === 'timelines' ? 'Timelines'
    : tabParam === 'testimonials' ? 'Testimonials'
    : 'Contents'
  const [activeTab, setActiveTab] = useState(initialTab)

  const { data: cohort, isLoading } = useQuery({
    queryKey: ['cohort', cohortId],
    queryFn: () => getCohort(cohortId).then((r) => r.data?.data || r.data),
  })

  if (isLoading) return <PageLoader />

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/cohorts" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '6px', textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Back to Cohorts
          </Link>
          <h2 className="page-title">{cohort?.title || 'Cohort Detail'}</h2>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((tab) => (
          <button key={tab} className={`tab-btn${activeTab === tab ? ' active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Contents' && <ContentTab cohortId={cohortId} />}
      {activeTab === 'FAQs' && <FaqTab cohortId={cohortId} />}
      {activeTab === 'Testimonials' && <TestimonialTab cohortId={cohortId} />}
      {activeTab === 'Timelines' && <TimelineTab cohortId={cohortId} />}
    </div>
  )
}

/* ---- Reusable tab builder ---- */
function CrudTab({ queryKey, queryFn, createFn, updateFn, deleteFn, renderItem, FormComponent, addTitle, editTitle }) {
  const queryClient = useQueryClient()
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({ queryKey, queryFn })

  const invalidate = () => queryClient.invalidateQueries({ queryKey })

  const createMutation = useMutation({
    mutationFn: createFn,
    onSuccess: () => { toast.success('Added successfully'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => updateFn(id, d),
    onSuccess: () => { toast.success('Updated'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteFn,
    onSuccess: () => { toast.success('Deleted'); invalidate(); setDeleteTarget(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const items = Array.isArray(data) ? data : data?.data || []
  const loading = createMutation.isPending || updateMutation.isPending

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
        <button className="btn btn-primary" onClick={() => setModal({ mode: 'add' })}>
          <Plus size={16} /> Add
        </button>
      </div>

      {isLoading ? (
        <div className="card"><div className="empty-state"><Spinner size={28} /></div></div>
      ) : items.length === 0 ? (
        <div className="card"><div className="empty-state"><p>No items yet.</p></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {items.map((item) => (
            <div key={item.id} className="card">
              <div className="card-body" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ flex: 1 }}>{renderItem(item)}</div>
                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                  <button className="btn-icon" onClick={() => setModal({ mode: 'edit', data: item })}><Pencil size={14} /></button>
                  <button className="btn-icon danger" onClick={() => setDeleteTarget(item)}><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!modal} onClose={() => setModal(null)}
        title={modal?.mode === 'edit' ? editTitle : addTitle} size="md"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
          <button className="btn btn-primary" form="crud-tab-form" type="submit" disabled={loading}>
            {loading ? <Spinner size={14} /> : null} {modal?.mode === 'edit' ? 'Save' : 'Add'}
          </button>
        </>}
      >
        <FormComponent
          formId="crud-tab-form"
          data={modal?.data}
          onSubmit={(d) => {
            if (modal?.mode === 'edit') updateMutation.mutate({ id: modal.data.id, ...d })
            else createMutation.mutate(d)
          }}
        />
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Delete" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
        </>}
      >
        <p>Delete this item? This cannot be undone.</p>
      </Modal>
    </div>
  )
}

/* ---- Content Tab ---- */
function ContentTab({ cohortId }) {
  return (
    <CrudTab
      queryKey={['cohort-contents', cohortId]}
      queryFn={() => getCohortContents(cohortId).then((r) => r.data?.data || r.data)}
      createFn={(d) => createCohortContent(cohortId, d)}
      updateFn={updateCohortContent}
      deleteFn={deleteCohortContent}
      addTitle="Add Content" editTitle="Edit Content"
      renderItem={(item) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {item.image && (
            <img
              src={`${IMG_BASE}${item.image}`}
              alt={item.title}
              style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
              onError={(e) => { e.target.style.display = 'none' }}
            />
          )}
          <div style={{ fontWeight: 600 }}>{item.title}</div>
        </div>
      )}
      FormComponent={({ formId, data, onSubmit }) => {
        const { register, handleSubmit, formState: { errors } } = useForm()
        return (
          <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label className="form-label required">Title</label>
              <input className={`form-control${errors.title ? ' error' : ''}`} defaultValue={data?.title || ''}
                {...register('title', { required: 'Required' })} />
            </div>
            <div className="form-group">
              <label className="form-label">Image (filename)</label>
              <input className="form-control" placeholder="image.jpg" defaultValue={data?.image || ''} {...register('image')} />
            </div>
          </form>
        )
      }}
    />
  )
}

/* ---- FAQ Tab ---- */
function FaqTab({ cohortId }) {
  return (
    <CrudTab
      queryKey={['cohort-faqs', cohortId]}
      queryFn={() => getCohortFaqs(cohortId).then((r) => r.data?.data || r.data)}
      createFn={(d) => createCohortFaq(cohortId, d)}
      updateFn={updateCohortFaq}
      deleteFn={deleteCohortFaq}
      addTitle="Add FAQ" editTitle="Edit FAQ"
      renderItem={(item) => (
        <div>
          <div style={{ fontWeight: 600 }}>{item.question}</div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>{item.answer}</div>
        </div>
      )}
      FormComponent={({ formId, data, onSubmit }) => {
        const { register, handleSubmit, formState: { errors } } = useForm()
        return (
          <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label className="form-label required">Question</label>
              <input className={`form-control${errors.question ? ' error' : ''}`} defaultValue={data?.question || ''}
                {...register('question', { required: 'Required' })} />
            </div>
            <div className="form-group">
              <label className="form-label required">Answer</label>
              <textarea className={`form-control${errors.answer ? ' error' : ''}`} rows={4} defaultValue={data?.answer || ''}
                {...register('answer', { required: 'Required' })} />
            </div>
          </form>
        )
      }}
    />
  )
}

/* ---- Testimonial Tab ---- */
function TestimonialTab({ cohortId }) {
  return (
    <CrudTab
      queryKey={['cohort-testimonials', cohortId]}
      queryFn={() => getCohortTestimonials(cohortId).then((r) => r.data?.data || r.data)}
      createFn={(d) => createCohortTestimonial(cohortId, d)}
      updateFn={updateCohortTestimonial}
      deleteFn={deleteCohortTestimonial}
      addTitle="Add Testimonial" editTitle="Edit Testimonial"
      renderItem={(item) => (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          {item.image && (
            <img
              src={`${IMG_BASE}${item.image}`}
              alt={item.name}
              style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: '50%', flexShrink: 0 }}
              onError={(e) => { e.target.style.display = 'none' }}
            />
          )}
          <div>
            <div style={{ fontWeight: 600 }}>{item.name}</div>
            <div style={{ fontSize: '12px', color: 'var(--color-primary)', marginBottom: '4px' }}>{item.role}</div>
            <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>"{item.content}"</div>
            {item.video_link && <div style={{ fontSize: '12px', marginTop: '4px' }}><a href={item.video_link} target="_blank" rel="noreferrer">Video</a></div>}
          </div>
        </div>
      )}
      FormComponent={({ formId, data, onSubmit }) => {
        const { register, handleSubmit, formState: { errors } } = useForm()
        return (
          <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label className="form-label required">Name</label>
              <input className={`form-control${errors.name ? ' error' : ''}`} defaultValue={data?.name || ''}
                {...register('name', { required: 'Required' })} />
            </div>
            <div className="form-group">
              <label className="form-label">Role / Position</label>
              <input className="form-control" defaultValue={data?.role || ''} {...register('role')} />
            </div>
            <div className="form-group">
              <label className="form-label required">Content</label>
              <textarea className={`form-control${errors.content ? ' error' : ''}`} rows={4} defaultValue={data?.content || ''}
                {...register('content', { required: 'Required' })} />
            </div>
            <div className="form-group">
              <label className="form-label">Image (filename)</label>
              <input className="form-control" placeholder="photo.jpg" defaultValue={data?.image || ''} {...register('image')} />
            </div>
            <div className="form-group">
              <label className="form-label">Video Link</label>
              <input className="form-control" placeholder="https://..." defaultValue={data?.video_link || ''} {...register('video_link')} />
            </div>
          </form>
        )
      }}
    />
  )
}

/* ---- Timeline Tab ---- */
function TimelineTab({ cohortId }) {
  return (
    <CrudTab
      queryKey={['cohort-timelines', cohortId]}
      queryFn={() => getCohortTimelines(cohortId).then((r) => r.data?.data || r.data)}
      createFn={(d) => createCohortTimeline(cohortId, d)}
      updateFn={updateCohortTimeline}
      deleteFn={deleteCohortTimeline}
      addTitle="Add Timeline Event" editTitle="Edit Timeline Event"
      renderItem={(item) => (
        <div>
          <div style={{ fontWeight: 600 }}>{item.title}</div>
          {item.description && <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '2px' }}>{item.description}</div>}
          <div style={{ display: 'flex', gap: '12px', marginTop: '4px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
            {item.position && <span>Position: {item.position}</span>}
            {item.duration && <span>Duration: {item.duration}</span>}
          </div>
        </div>
      )}
      FormComponent={({ formId, data, onSubmit }) => {
        const { register, handleSubmit, formState: { errors } } = useForm()
        return (
          <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label className="form-label required">Title</label>
              <input className={`form-control${errors.title ? ' error' : ''}`} defaultValue={data?.title || ''}
                {...register('title', { required: 'Required' })} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" rows={3} defaultValue={data?.description || ''} {...register('description')} />
            </div>
            <div className="form-group">
              <label className="form-label">Position</label>
              <input className="form-control" defaultValue={data?.position || ''} {...register('position')} />
            </div>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <input className="form-control" defaultValue={data?.duration || ''} {...register('duration')} />
            </div>
            <div className="form-group">
              <label className="form-label">Image (filename)</label>
              <input className="form-control" placeholder="image.jpg" defaultValue={data?.image || ''} {...register('image')} />
            </div>
          </form>
        )
      }}
    />
  )
}
