import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getAllContents, getAllFaqs, getAllTestimonials, getAllTimelines,
         deleteCohortContent, deleteCohortFaq, deleteCohortTestimonial, deleteCohortTimeline } from '../../api/cohorts'
import Modal from '../../components/UI/Modal'
import { Spinner } from '../../components/UI/Loader'

const IMG_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost/DW/uploads/cohort-courses/images/'
  : '/uploads/cohort-courses/images/'

/* ── shared card shell ── */
function ItemCard({ children, onDelete, loading }) {
  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <div className="card-body">
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>{children}</div>
          <button
            className="btn btn-danger"
            style={{ fontSize: '12px', padding: '5px 12px', flexShrink: 0 }}
            disabled={loading}
            onClick={onDelete}
          >
            {loading ? <Spinner size={12} /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Contents page ── */
function ContentsPage() {
  const queryClient = useQueryClient()
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['cohort-all-contents'],
    queryFn: () => getAllContents().then((r) => r.data?.data || []),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCohortContent(id),
    onSuccess: () => {
      toast.success('Content deleted')
      queryClient.invalidateQueries({ queryKey: ['cohort-all-contents'] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const items = Array.isArray(data) ? data : data || []

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Cohort Course Contents</h2>
        </div>
      </div>

      {isLoading ? (
        <div className="card"><div className="empty-state"><Spinner size={28} /></div></div>
      ) : items.length === 0 ? (
        <div className="card"><div className="empty-state"><p>There are no Cohort Contents yet.</p></div></div>
      ) : items.map((item) => (
        <ItemCard key={item.id} onDelete={() => setDeleteTarget(item)}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <img
              src={`${IMG_BASE}${item.image}`}
              alt={item.title}
              style={{ width: 70, height: 60, objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
              onError={(e) => { e.target.style.display = 'none' }}
            />
            <div>
              <h4 style={{ fontWeight: 700, fontSize: '15px', marginBottom: 4 }}>{item.title}</h4>
              <p style={{ fontSize: '13px', color: 'var(--color-primary)', margin: 0 }}>
                <strong>Course Title:</strong> {item.course_title || '—'}
              </p>
            </div>
          </div>
        </ItemCard>
      ))}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Content" size="sm"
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

/* ── FAQs page ── */
function FaqsPage() {
  const queryClient = useQueryClient()
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['cohort-all-faqs'],
    queryFn: () => getAllFaqs().then((r) => r.data?.data || []),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCohortFaq(id),
    onSuccess: () => {
      toast.success('FAQ deleted')
      queryClient.invalidateQueries({ queryKey: ['cohort-all-faqs'] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const items = Array.isArray(data) ? data : data || []

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Cohort Course FAQs</h2>
        </div>
      </div>

      {isLoading ? (
        <div className="card"><div className="empty-state"><Spinner size={28} /></div></div>
      ) : items.length === 0 ? (
        <div className="card"><div className="empty-state"><p>There are no Cohort FAQs yet.</p></div></div>
      ) : items.map((item) => (
        <ItemCard key={item.id} onDelete={() => setDeleteTarget(item)}>
          <p style={{ fontSize: '13px', color: 'var(--color-primary)', marginBottom: 8 }}>
            <strong>Course Title:</strong> {item.course_title || '—'}
          </p>
          <div style={{ marginBottom: 8 }}>
            <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: 4 }}>Question:</p>
            <input
              type="text"
              readOnly
              value={item.question || ''}
              className="form-control"
              style={{ background: 'var(--color-bg-subtle)', cursor: 'default' }}
            />
          </div>
          <div>
            <p style={{ fontSize: '13px', fontWeight: 600, marginBottom: 4 }}>Answer:</p>
            <input
              type="text"
              readOnly
              value={item.answer || ''}
              className="form-control"
              style={{ background: 'var(--color-bg-subtle)', cursor: 'default' }}
            />
          </div>
        </ItemCard>
      ))}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete FAQ" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </button>
        </>}
      >
        <p>Delete this FAQ? This cannot be undone.</p>
      </Modal>
    </div>
  )
}

/* ── Timelines page ── */
function exportTimelinesCSV(items) {
  const headers = ['S/N', 'Title', 'Description', 'Position', 'Duration', 'Course Title']
  const rows = items.map((item, i) => [
    i + 1,
    item.title || '',
    item.description || '',
    item.position || '',
    item.duration || '',
    item.course_title || '',
  ])
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a'); a.href = url; a.download = 'cohort-timelines.csv'; a.click()
  URL.revokeObjectURL(url)
}

function TimelinesPage() {
  const queryClient = useQueryClient()
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['cohort-all-timelines'],
    queryFn: () => getAllTimelines().then((r) => r.data?.data || []),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCohortTimeline(id),
    onSuccess: () => {
      toast.success('Timeline deleted')
      queryClient.invalidateQueries({ queryKey: ['cohort-all-timelines'] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const items = Array.isArray(data) ? data : data || []

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Cohort Course Timelines</h2>
        </div>
        <button className="btn btn-secondary" onClick={() => exportTimelinesCSV(items)} disabled={items.length === 0}>
          Export to Excel
        </button>
      </div>

      {isLoading ? (
        <div className="card"><div className="empty-state"><Spinner size={28} /></div></div>
      ) : items.length === 0 ? (
        <div className="card"><div className="empty-state"><p>There are no Cohort Timelines yet.</p></div></div>
      ) : items.map((item) => (
        <ItemCard key={item.id} onDelete={() => setDeleteTarget(item)}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            {item.image && (
              <img
                src={`${IMG_BASE}${item.image}`}
                alt={item.title}
                style={{ width: 70, height: 60, objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
                onError={(e) => { e.target.style.display = 'none' }}
              />
            )}
            <div>
              <h4 style={{ fontWeight: 700, fontSize: '15px', marginBottom: 4 }}>{item.title}</h4>
              <p style={{ fontSize: '13px', color: 'var(--color-primary)', margin: 0 }}>
                <strong>Course Title:</strong> {item.course_title || '—'}
              </p>
              {item.description && <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', margin: '4px 0 0' }}>{item.description}</p>}
              <div style={{ display: 'flex', gap: '16px', marginTop: '4px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                {item.position && <span>Position: {item.position}</span>}
                {item.duration && <span>Duration: {item.duration}</span>}
              </div>
            </div>
          </div>
        </ItemCard>
      ))}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Timeline" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </button>
        </>}
      >
        <p>Delete this timeline? This cannot be undone.</p>
      </Modal>
    </div>
  )
}

/* ── Testimonials page ── */
function TestimonialsPage() {
  const queryClient = useQueryClient()
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['cohort-all-testimonials'],
    queryFn: () => getAllTestimonials().then((r) => r.data?.data || []),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCohortTestimonial(id),
    onSuccess: () => {
      toast.success('Testimonial deleted')
      queryClient.invalidateQueries({ queryKey: ['cohort-all-testimonials'] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const items = Array.isArray(data) ? data : data || []

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Cohort Course Testimonials</h2>
        </div>
      </div>

      {isLoading ? (
        <div className="card"><div className="empty-state"><Spinner size={28} /></div></div>
      ) : items.length === 0 ? (
        <div className="card"><div className="empty-state"><p>There are no Cohort Testimonials yet.</p></div></div>
      ) : items.map((item) => (
        <ItemCard key={item.id} onDelete={() => setDeleteTarget(item)}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <img
              src={`${IMG_BASE}${item.image}`}
              alt={item.name}
              style={{ width: 70, height: 60, objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }}
              onError={(e) => { e.target.style.display = 'none' }}
            />
            <div style={{ flex: 1 }}>
              <h4 style={{ fontWeight: 700, fontSize: '15px', marginBottom: 2 }}>{item.name}</h4>
              <p style={{ fontSize: '13px', color: 'var(--color-primary)', marginBottom: 6 }}>
                <strong>Course Title:</strong> {item.course_title || '—'}
              </p>
              <div style={{ display: 'flex', gap: '24px', marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Name</div>
                  <div style={{ fontWeight: 600, fontSize: '13px' }}>{item.name}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Role</div>
                  <div style={{ fontWeight: 600, fontSize: '13px' }}>{item.role || '—'}</div>
                </div>
              </div>
              {item.content && (
                <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', fontStyle: 'italic' }}>{item.content}</p>
              )}
            </div>
          </div>
        </ItemCard>
      ))}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Testimonial" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </button>
        </>}
      >
        <p>Delete this testimonial? This cannot be undone.</p>
      </Modal>
    </div>
  )
}

/* ── Router ── */
export default function CohortItemsPage({ type }) {
  if (type === 'contents')     return <ContentsPage />
  if (type === 'faqs')         return <FaqsPage />
  if (type === 'timelines')    return <TimelinesPage />
  if (type === 'testimonials') return <TestimonialsPage />
  return null
}
