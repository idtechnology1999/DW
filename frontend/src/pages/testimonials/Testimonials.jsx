import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTestimonials, deleteTestimonial } from '../../api/testimonials'
import Table from '../../components/UI/Table'
import Modal from '../../components/UI/Modal'
import { truncate } from '../../utils/helpers'

export default function Testimonials() {
  const queryClient = useQueryClient()
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['testimonials'],
    queryFn: () => getTestimonials().then((r) => r.data?.data || r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteTestimonial(id),
    onSuccess: () => {
      toast.success('Testimonial deleted')
      queryClient.invalidateQueries({ queryKey: ['testimonials'] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const testimonials = Array.isArray(data) ? data : data?.testimonials || []

  const IMG_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost/DW/uploads/testimonials/'
    : '/uploads/testimonials/'

  const columns = [
    {
      key: 'image',
      label: '',
      thStyle: { width: '56px' },
      render: (v, r) => (
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--color-primary-light)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {v ? <img src={`${IMG_BASE}${v}`} alt={r.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e)=>{e.target.style.display='none'}} />
            : <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{r.name?.[0]?.toUpperCase() || '?'}</span>}
        </div>
      ),
    },
    { key: 'name', label: 'Name', render: (v) => <span style={{ fontWeight: 600 }}>{v}</span> },
    { key: 'course', label: 'Course', render: (v) => v || '—' },
    { key: 'comment', label: 'Testimonial', render: (v) => <em style={{ color: 'var(--color-text-muted)' }}>"{truncate(v, 80)}"</em> },
    {
      key: 'id',
      label: 'Actions',
      thStyle: { textAlign: 'right' }, tdStyle: { textAlign: 'right' },
      render: (id, row) => (
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <Link to={`/testimonials/${id}/edit`} className="btn-icon"><Pencil size={14} /></Link>
          <button className="btn-icon danger" onClick={() => setDeleteTarget(row)}><Trash2 size={14} /></button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Testimonials</h2>
          <p className="page-subtitle">Manage customer testimonials</p>
        </div>
        <Link to="/testimonials/add" className="btn btn-primary"><Plus size={16} /> Add Testimonial</Link>
      </div>

      <div className="card">
        <Table columns={columns} data={testimonials} loading={isLoading} emptyMessage="No testimonials found." />
      </div>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Testimonial" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
        </>}
      >
        <p>Delete testimonial from <strong>{deleteTarget?.name}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  )
}
