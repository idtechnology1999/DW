import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Link as LinkIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import Table from '../../components/UI/Table'
import Modal from '../../components/UI/Modal'
import { Spinner } from '../../components/UI/Loader'
import { useForm } from 'react-hook-form'

const getBatches  = ()         => api.get('/batches').then(r => r.data?.data || [])
const getCourses  = ()         => api.get('/courses?per_page=100').then(r => r.data?.data || [])
const addBatch    = (data)     => api.post('/batches', data)
const updateBatch = (id, data) => api.put(`/batches/${id}`, data)
const deleteBatch = (id)       => api.delete(`/batches/${id}`)

export default function Batches() {
  const qc = useQueryClient()
  const [showAdd,    setShowAdd]    = useState(false)
  const [linkTarget, setLinkTarget] = useState(null)   // batch being edited
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: batches = [], isLoading } = useQuery({ queryKey: ['batches'], queryFn: getBatches })
  const { data: courses = [] }            = useQuery({ queryKey: ['courses-list'], queryFn: getCourses })

  const addForm  = useForm()
  const linkForm = useForm()

  const addMutation = useMutation({
    mutationFn: addBatch,
    onSuccess: () => {
      toast.success('Batch added')
      qc.invalidateQueries({ queryKey: ['batches'] })
      addForm.reset()
      setShowAdd(false)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to add batch'),
  })

  const linkMutation = useMutation({
    mutationFn: ({ id, data }) => updateBatch(id, data),
    onSuccess: () => {
      toast.success('Class link updated')
      qc.invalidateQueries({ queryKey: ['batches'] })
      setLinkTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to update'),
  })

  const delMutation = useMutation({
    mutationFn: deleteBatch,
    onSuccess: () => {
      toast.success('Batch deleted')
      qc.invalidateQueries({ queryKey: ['batches'] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to delete'),
  })

  const openLinkModal = (batch) => {
    setLinkTarget(batch)
    linkForm.reset({
      class_link: batch.class_link || '',
      class_date: batch.class_date || '',
      payment:    batch.payment    || '1',
    })
  }

  const columns = [
    { key: 'id',          label: '#',       thStyle: { width: 50 } },
    { key: 'batch_name',  label: 'Batch'    },
    { key: 'course_name', label: 'Course'   },
    {
      key: 'class_link',
      label: 'Class Link',
      render: (v) => v
        ? <a href={v} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', fontSize: '13px' }}>View Link</a>
        : <span style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>—</span>,
    },
    {
      key: 'payment',
      label: 'Access',
      render: (v) => (
        <span className={`badge badge-${v == 2 ? 'warning' : 'success'}`}>
          {v == 2 ? 'Full Payment Only' : 'Part & Full Payment'}
        </span>
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      thStyle: { textAlign: 'right' },
      tdStyle: { textAlign: 'right' },
      render: (id, row) => (
        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
          <button
            className="btn btn-secondary"
            style={{ fontSize: '12px', padding: '5px 10px' }}
            onClick={() => openLinkModal(row)}
            title="Update Class Link"
          >
            <LinkIcon size={13} /> Update Class Link
          </button>
          <button className="btn-icon danger" onClick={() => setDeleteTarget(row)} title="Delete">
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Course Batches</h2>
          <p className="page-subtitle">Manage course batches and class links</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Add Batch
        </button>
      </div>

      <div className="card">
        <Table columns={columns} data={batches} loading={isLoading} emptyMessage="No batches found." />
      </div>

      {/* Add Batch Modal */}
      <Modal
        isOpen={showAdd}
        onClose={() => { setShowAdd(false); addForm.reset() }}
        title="Add Batch"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => { setShowAdd(false); addForm.reset() }}>Cancel</button>
            <button className="btn btn-primary" form="batch-form" type="submit" disabled={addMutation.isPending}>
              {addMutation.isPending ? <Spinner size={14} /> : null} Add Batch
            </button>
          </>
        }
      >
        <form id="batch-form" onSubmit={addForm.handleSubmit((d) => addMutation.mutate(d))}>
          <div className="form-group">
            <label className="form-label required">Batch Name</label>
            <input
              className={`form-control${addForm.formState.errors.name ? ' error' : ''}`}
              placeholder="e.g. Batch A"
              {...addForm.register('name', { required: 'Required' })}
            />
            {addForm.formState.errors.name && <span className="form-error">{addForm.formState.errors.name.message}</span>}
          </div>
          <div className="form-group">
            <label className="form-label required">Course</label>
            <select
              className={`form-control${addForm.formState.errors.course_id ? ' error' : ''}`}
              {...addForm.register('course_id', { required: 'Required' })}
            >
              <option value="">Select course</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            {addForm.formState.errors.course_id && <span className="form-error">{addForm.formState.errors.course_id.message}</span>}
          </div>
        </form>
      </Modal>

      {/* Update Class Link Modal */}
      <Modal
        isOpen={!!linkTarget}
        onClose={() => setLinkTarget(null)}
        title={`Update Class Link — ${linkTarget?.batch_name || ''}`}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setLinkTarget(null)}>Cancel</button>
            <button className="btn btn-primary" form="link-form" type="submit" disabled={linkMutation.isPending}>
              {linkMutation.isPending ? <Spinner size={14} /> : null} Save Link
            </button>
          </>
        }
      >
        <form id="link-form" onSubmit={linkForm.handleSubmit((d) => linkMutation.mutate({ id: linkTarget.id, data: d }))}>
          <div className="form-group">
            <label className="form-label required">Class Link</label>
            <input
              type="url"
              className="form-control"
              placeholder="https://zoom.us/..."
              {...linkForm.register('class_link', { required: 'Class link is required' })}
            />
            {linkForm.formState.errors.class_link && <span className="form-error">{linkForm.formState.errors.class_link.message}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Class Date</label>
            <input type="date" className="form-control" {...linkForm.register('class_date')} />
          </div>
          <div className="form-group">
            <label className="form-label">Available for Students who have paid</label>
            <select className="form-control" {...linkForm.register('payment')}>
              <option value="1">Part &amp; Full Payment</option>
              <option value="2">Full Payment Only</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Batch"
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={() => delMutation.mutate(deleteTarget.id)} disabled={delMutation.isPending}>
              {delMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </>
        }
      >
        <p>Delete batch <strong>{deleteTarget?.batch_name}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  )
}
