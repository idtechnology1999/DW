import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Plus, Trash2, Key, Copy, Eye, EyeOff } from 'lucide-react'
import { getApiKeys, createApiKey, deleteApiKey } from '../../api/users'
import Table from '../../components/UI/Table'
import Modal from '../../components/UI/Modal'
import { Spinner } from '../../components/UI/Loader'
import { formatDate } from '../../utils/helpers'

export default function ApiKeys() {
  const queryClient = useQueryClient()
  const [addModal, setAddModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [visibleKeys, setVisibleKeys] = useState({})

  const { data, isLoading } = useQuery({
    queryKey: ['api-keys'],
    queryFn: () => getApiKeys().then((r) => r.data?.data || r.data),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['api-keys'] })

  const createMutation = useMutation({
    mutationFn: (d) => createApiKey(d),
    onSuccess: () => { toast.success('Key generated'); invalidate(); setAddModal(false) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteApiKey(id),
    onSuccess: () => { toast.success('Key deleted'); invalidate(); setDeleteTarget(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const keys = Array.isArray(data) ? data : []

  const toggleVisible = (id) => setVisibleKeys((v) => ({ ...v, [id]: !v[id] }))

  const copyKey = (key) => {
    navigator.clipboard.writeText(key).then(() => toast.success('Copied to clipboard!'))
  }

  const maskKey = (key) => {
    if (!key) return '—'
    return key.slice(0, 4) + '•'.repeat(Math.max(0, key.length - 8)) + key.slice(-4)
  }

  const columns = [
    { key: 'note', label: 'Note / Description', render: (v) => <span style={{ fontWeight: 600 }}>{v || '—'}</span> },
    {
      key: 'key',
      label: 'Key',
      render: (v, r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <code style={{
            fontFamily: 'monospace', fontSize: '12px', background: 'var(--color-bg)',
            padding: '4px 8px', borderRadius: '4px', letterSpacing: '0.5px',
          }}>
            {visibleKeys[r.id] ? v : maskKey(v)}
          </code>
          <button className="btn-icon" onClick={() => toggleVisible(r.id)} title={visibleKeys[r.id] ? 'Hide' : 'Show'}>
            {visibleKeys[r.id] ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
          <button className="btn-icon" onClick={() => copyKey(v)} title="Copy"><Copy size={13} /></button>
        </div>
      ),
    },
    {
      key: 'used',
      label: 'Status',
      render: (v, r) => (
        <span className={`badge badge-${v ? 'danger' : 'success'}`}>
          {v ? `Used${r.used_by_name ? ` by ${r.used_by_name}` : ''}` : 'Available'}
        </span>
      ),
    },
    { key: 'created_at', label: 'Created', render: (v) => formatDate(v) },
    {
      key: 'id',
      label: '',
      tdStyle: { textAlign: 'right' },
      render: (id, row) => (
        <button className="btn-icon danger" onClick={() => setDeleteTarget(row)}><Trash2 size={14} /></button>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Department Keys</h2>
          <p className="page-subtitle">Manage registration passkeys for admin accounts</p>
        </div>
        <button className="btn btn-primary" onClick={() => setAddModal(true)}>
          <Plus size={16} /> Generate Key
        </button>
      </div>

      <div className="card">
        <Table columns={columns} data={keys} loading={isLoading} emptyMessage="No keys found." />
      </div>

      <Modal isOpen={addModal} onClose={() => { setAddModal(false); reset() }} title="Generate Department Key" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => { setAddModal(false); reset() }}>Cancel</button>
          <button className="btn btn-primary" form="apikey-form" type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? <Spinner size={14} /> : <Key size={14} />} Generate
          </button>
        </>}
      >
        <form id="apikey-form" onSubmit={handleSubmit((d) => createMutation.mutate(d))} noValidate>
          <div className="form-group">
            <label className="form-label">Note / Description</label>
            <input className="form-control" placeholder="e.g. For new admin registration"
              {...register('note')} />
          </div>
          <div className="form-group">
            <label className="form-label">How many keys to generate</label>
            <input type="number" min="1" max="50" className={`form-control${errors.count ? ' error' : ''}`}
              defaultValue="1"
              {...register('count', { min: { value: 1, message: 'Minimum 1' }, max: { value: 50, message: 'Maximum 50' } })} />
            {errors.count && <span className="form-error">{errors.count.message}</span>}
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Key" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
        </>}
      >
        <p>Delete this key? Any admin using it for registration will be blocked.</p>
      </Modal>
    </div>
  )
}
