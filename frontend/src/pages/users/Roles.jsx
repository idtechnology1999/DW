import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Settings } from 'lucide-react'
import { getRoles, createRole, updateRole, deleteRole, getFeatures, setRoleFeatures } from '../../api/users'
import Table from '../../components/UI/Table'
import Modal from '../../components/UI/Modal'
import { Spinner } from '../../components/UI/Loader'

export default function Roles() {
  const queryClient = useQueryClient()
  const location = useLocation()
  const [modal, setModal] = useState(null) // {mode:'add'|'edit'|'features', data?}
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    if (location.pathname === '/roles/add') setModal({ mode: 'add' })
  }, [location.pathname])

  const { data, isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles().then((r) => r.data?.data || r.data),
  })

  const { data: featuresData } = useQuery({
    queryKey: ['features'],
    queryFn: () => getFeatures().then((r) => r.data?.data || r.data),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['roles'] })

  const createMutation = useMutation({
    mutationFn: (d) => createRole(d),
    onSuccess: () => { toast.success('Role created'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => updateRole(id, d),
    onSuccess: () => { toast.success('Role updated'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteRole(id),
    onSuccess: () => { toast.success('Role deleted'); invalidate(); setDeleteTarget(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const featuresMutation = useMutation({
    mutationFn: ({ id, feature_ids }) => setRoleFeatures(id, { feature_ids }),
    onSuccess: () => { toast.success('Features updated'); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const roles = Array.isArray(data) ? data : data?.roles || []
  const allFeatures = Array.isArray(featuresData) ? featuresData : featuresData?.features || []
  const loading = createMutation.isPending || updateMutation.isPending

  const columns = [
    { key: 'name', label: 'Role Name', render: (v) => <span style={{ fontWeight: 600 }}>{v}</span> },
    { key: 'description', label: 'Description', render: (v) => v || '—' },
    {
      key: 'id',
      label: 'Actions',
      thStyle: { textAlign: 'right' }, tdStyle: { textAlign: 'right' },
      render: (id, row) => (
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <button className="btn-icon" title="Manage Features" onClick={() => setModal({ mode: 'features', data: row })}><Settings size={14} /></button>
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
          <h2 className="page-title">Roles</h2>
          <p className="page-subtitle">Manage user roles and permissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ mode: 'add' })}>
          <Plus size={16} /> Add Role
        </button>
      </div>

      <div className="card">
        <Table columns={columns} data={roles} loading={isLoading} emptyMessage="No roles found." />
      </div>

      {/* Add/Edit Modal */}
      {(modal?.mode === 'add' || modal?.mode === 'edit') && (
        <RoleFormModal
          isOpen
          mode={modal.mode}
          data={modal.data}
          onClose={() => setModal(null)}
          onSubmit={(d) => {
            if (modal.mode === 'edit') updateMutation.mutate({ id: modal.data.id, ...d })
            else createMutation.mutate(d)
          }}
          loading={loading}
        />
      )}

      {/* Features Modal */}
      {modal?.mode === 'features' && (
        <FeaturesModal
          isOpen
          role={modal.data}
          allFeatures={allFeatures}
          onClose={() => setModal(null)}
          onSave={(selectedKeys) => {
            const feature_ids = selectedKeys
              .map((k) => allFeatures.find((f) => (f.feature_key || f.key) === k)?.id)
              .filter(Boolean)
            featuresMutation.mutate({ id: modal.data.id, feature_ids })
          }}
          loading={featuresMutation.isPending}
        />
      )}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Role" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
        </>}
      >
        <p>Delete role <strong>{deleteTarget?.name}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  )
}

function RoleFormModal({ isOpen, mode, data, onClose, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors } } = useForm()
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={mode === 'edit' ? 'Edit Role' : 'Add Role'} size="sm"
      footer={<>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" form="role-form" type="submit" disabled={loading}>
          {loading ? <Spinner size={14} /> : null} {mode === 'edit' ? 'Save' : 'Create'}
        </button>
      </>}
    >
      <form id="role-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-group">
          <label className="form-label required">Role Name</label>
          <input className={`form-control${errors.name ? ' error' : ''}`} defaultValue={data?.name || ''}
            {...register('name', { required: 'Name is required' })} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-control" rows={3} defaultValue={data?.description || ''} {...register('description')} />
        </div>
      </form>
    </Modal>
  )
}

function FeaturesModal({ isOpen, role, allFeatures, onClose, onSave, loading }) {
  const current = Array.isArray(role?.features)
    ? role.features.map((f) => f.feature_key || f.key || f)
    : []

  const [selected, setSelected] = useState(null)
  const effective = selected ?? current

  const toggle = (key) => {
    setSelected((prev) => {
      const arr = prev ?? current
      return arr.includes(key) ? arr.filter((k) => k !== key) : [...arr, key]
    })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Features for "${role?.name}"`} size="md"
      footer={<>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={() => onSave(effective)} disabled={loading}>
          {loading ? <Spinner size={14} /> : null} Save Features
        </button>
      </>}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {allFeatures.map((feature) => {
          const key = feature.feature_key || feature.key || feature.name
          const checked = effective.includes(key)
          return (
            <label key={key} style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '10px 12px', borderRadius: 'var(--radius-sm)',
              background: checked ? 'var(--color-primary-light)' : 'var(--color-bg)',
              cursor: 'pointer', border: `1.5px solid ${checked ? 'var(--color-primary)' : 'var(--color-border)'}`,
              transition: 'var(--transition)',
            }}>
              <input type="checkbox" checked={checked} onChange={() => toggle(key)} style={{ width: 'auto', cursor: 'pointer' }} />
              <div style={{ fontWeight: 600, fontSize: '13px' }}>{feature.name || key}</div>
            </label>
          )
        })}
        {allFeatures.length === 0 && <p style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>No features defined yet.</p>}
      </div>
    </Modal>
  )
}
