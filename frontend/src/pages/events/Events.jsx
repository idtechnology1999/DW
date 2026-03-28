import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import { getEvents, deleteEvent } from '../../api/events'
import Table from '../../components/UI/Table'
import SearchInput from '../../components/UI/SearchInput'
import Pagination from '../../components/UI/Pagination'
import Modal from '../../components/UI/Modal'
import { truncate } from '../../utils/helpers'

export default function Events() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const perPage = 20

  const { data, isLoading } = useQuery({
    queryKey: ['events', { search, page }],
    queryFn: () => getEvents({ search, page, per_page: perPage }).then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteEvent(id),
    onSuccess: () => {
      toast.success('Event deleted')
      queryClient.invalidateQueries({ queryKey: ['events'] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const events = data?.data || data?.events || []
  const total = data?.total || data?.meta?.total || events.length

  const IMG_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost/DW/uploads/events/'
    : '/uploads/events/'

  const columns = [
    {
      key: 'image',
      label: '',
      thStyle: { width: '60px' },
      render: (v, r) => v ? (
        <img src={`${IMG_BASE}${v}`} alt={r.name} style={{ width: 44, height: 44, borderRadius: '6px', objectFit: 'cover' }} onError={(e) => { e.target.style.display='none' }} />
      ) : (
        <div style={{ width: 44, height: 44, borderRadius: '6px', background: 'var(--color-warning-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Calendar size={18} color="var(--color-warning)" />
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Event Name',
      render: (v, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{truncate(v, 55)}</div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{r.category || '—'} · {r.host || '—'}</div>
        </div>
      ),
    },
    { key: 'address',  label: 'Location',  render: (v) => truncate(v, 40) || '—' },
    { key: 'capacity', label: 'Capacity',   render: (v) => v || '—' },
    { key: 'date',     label: 'Date',       render: (v) => v || '—' },
    { key: 'status',   label: 'Status',     render: (v) => (
      <span className={`badge badge-${v == 1 ? 'success' : v == 2 ? 'info' : 'gray'}`}>
        {v == 1 ? 'Upcoming' : v == 2 ? 'Happening' : 'Expired'}
      </span>
    )},
    {
      key: 'id',
      label: 'Actions',
      thStyle: { textAlign: 'right' }, tdStyle: { textAlign: 'right' },
      render: (id, row) => (
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <Link to={`/events/${id}/edit`} className="btn-icon"><Pencil size={14} /></Link>
          <button className="btn-icon danger" onClick={() => setDeleteTarget(row)}><Trash2 size={14} /></button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Events</h2>
          <p className="page-subtitle">Manage all events</p>
        </div>
        <Link to="/events/add" className="btn btn-primary"><Plus size={16} /> Add Event</Link>
      </div>

      <div className="card">
        <div className="card-header">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search events..." />
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{total} event{total !== 1 ? 's' : ''}</span>
        </div>
        <Table columns={columns} data={events} loading={isLoading} emptyMessage="No events found." />
        <div style={{ padding: '0 16px' }}>
          <Pagination page={page} total={total} perPage={perPage} onChange={setPage} />
        </div>
      </div>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Event" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
        </>}
      >
        <p>Delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  )
}
