import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { getFeatures, createFeature, updateFeature, deleteFeature } from '../../api/users'
import Table from '../../components/UI/Table'
import Modal from '../../components/UI/Modal'
import { Spinner } from '../../components/UI/Loader'

export default function Features() {
  const queryClient = useQueryClient()
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['features'],
    queryFn: () => getFeatures().then((r) => r.data?.data || r.data),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['features'] })

  const createMutation = useMutation({
    mutationFn: (d) => createFeature(d),
    onSuccess: () => { toast.success('Feature created'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => updateFeature(id, d),
    onSuccess: () => { toast.success('Feature updated'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteFeature(id),
    onSuccess: () => { toast.success('Feature deleted'); invalidate(); setDeleteTarget(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const features = Array.isArray(data) ? data : data?.features || []
  const loading = createMutation.isPending || updateMutation.isPending

  const columns = [
    {
      key: 'feature_key',
      label: 'Feature Key',
      render: (v) => (
        <code style={{ background: 'var(--color-bg)', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontFamily: 'monospace' }}>
          {v}
        </code>
      ),
    },
    { key: 'name', label: 'Name', render: (v) => <span style={{ fontWeight: 600 }}>{v || '—'}</span> },
    {
      key: 'id',
      label: 'Actions',
      thStyle: { textAlign: 'right' }, tdStyle: { textAlign: 'right' },
      render: (_, row) => (
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <button className="btn-icon" onClick={() => setModal({ mode: 'edit', data: row })}><Pencil size={14} /></button>
          <button className="btn-icon danger" onClick={() => setDeleteTarget(row)}><Trash2 size={14} /></button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">System Features</h2>
          <p className="page-subtitle">Define system features for role-based access control</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ mode: 'add' })}>
          <Plus size={16} /> Add Feature
        </button>
      </div>

      <div className="card">
        <Table columns={columns} data={features} loading={isLoading} emptyMessage="No features defined." />
      </div>

      <Modal isOpen={!!modal} onClose={() => setModal(null)}
        title={modal?.mode === 'edit' ? 'Edit Feature' : 'Add Feature'} size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
          <button className="btn btn-primary" form="feature-form" type="submit" disabled={loading}>
            {loading ? <Spinner size={14} /> : null} {modal?.mode === 'edit' ? 'Save' : 'Create'}
          </button>
        </>}
      >
        <FeatureForm
          formId="feature-form"
          data={modal?.data}
          onSubmit={(d) => {
            if (modal?.mode === 'edit') updateMutation.mutate({ id: modal.data.id, ...d })
            else createMutation.mutate(d)
          }}
        />
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Feature" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
        </>}
      >
        <p>Delete feature <code>{deleteTarget?.feature_key}</code>? Roles using this feature will lose access. This cannot be undone.</p>
      </Modal>
    </div>
  )
}

function FeatureForm({ formId, data, onSubmit }) {
  const { register, handleSubmit, formState: { errors } } = useForm()
  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="form-group">
        <label className="form-label required">Feature Key</label>
        <input
          className={`form-control${errors.feature_key ? ' error' : ''}`}
          placeholder="e.g. manage_courses"
          defaultValue={data?.feature_key || ''}
          style={{ fontFamily: 'monospace' }}
          {...register('feature_key', {
            required: 'Feature key is required',
            pattern: { value: /^[a-z_]+$/, message: 'Only lowercase letters and underscores' },
          })}
        />
        {errors.feature_key && <span className="form-error">{errors.feature_key.message}</span>}
        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px', display: 'block' }}>
          Use lowercase letters and underscores only.
        </span>
      </div>
      <div className="form-group">
        <label className="form-label required">Name</label>
        <input
          className={`form-control${errors.name ? ' error' : ''}`}
          placeholder="e.g. Manage Courses"
          defaultValue={data?.name || ''}
          {...register('name', { required: 'Name is required' })}
        />
        {errors.name && <span className="form-error">{errors.name.message}</span>}
      </div>
    </form>
  )
}
