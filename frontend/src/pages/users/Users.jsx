import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Shield } from 'lucide-react'
import { getUsers, createUser, updateUser, deleteUser, getRoles } from '../../api/users'
import Table from '../../components/UI/Table'
import SearchInput from '../../components/UI/SearchInput'
import Modal from '../../components/UI/Modal'
import { Spinner } from '../../components/UI/Loader'
import { formatDate } from '../../utils/helpers'

export default function UsersPage() {
  const queryClient = useQueryClient()
  const location = useLocation()
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    if (location.pathname === '/users/add') setModal({ mode: 'add' })
  }, [location.pathname])

  const { data, isLoading } = useQuery({
    queryKey: ['users', search],
    queryFn: () => getUsers({ search }).then((r) => r.data?.data || r.data),
  })

  const { data: rolesData } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles().then((r) => r.data?.data || r.data),
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['users'] })

  const createMutation = useMutation({
    mutationFn: (d) => createUser(d),
    onSuccess: () => { toast.success('User created'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, ...d }) => updateUser(id, d),
    onSuccess: () => { toast.success('User updated'); invalidate(); setModal(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteUser(id),
    onSuccess: () => { toast.success('User deleted'); invalidate(); setDeleteTarget(null) },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed'),
  })

  const users = Array.isArray(data) ? data : data?.users || []
  const roles = Array.isArray(rolesData) ? rolesData : rolesData?.roles || []
  const loading = createMutation.isPending || updateMutation.isPending

  const columns = [
    {
      key: 'username',
      label: 'User',
      render: (v, r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%', background: 'var(--color-primary-light)',
            color: 'var(--color-primary)', fontWeight: 700, fontSize: '13px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {(v || r.name || '?')[0]?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>{v || r.name || '—'}</div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{r.email}</div>
          </div>
        </div>
      ),
    },
    { key: 'role_name', label: 'Department', render: (v) => (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 500 }}>
        <Shield size={12} color="var(--color-primary)" /> {v || '—'}
      </span>
    )},
    { key: 'created_at', label: 'Registered', render: (v) => formatDate(v) },
    {
      key: 'id',
      label: 'Actions',
      thStyle: { textAlign: 'right' }, tdStyle: { textAlign: 'right' },
      render: (id, row) => (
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
          <h2 className="page-title">Admin Users</h2>
          <p className="page-subtitle">Manage admin accounts and permissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ mode: 'add' })}>
          <Plus size={16} /> Add User
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <SearchInput value={search} onChange={setSearch} placeholder="Search users..." />
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{users.length} user{users.length !== 1 ? 's' : ''}</span>
        </div>
        <Table columns={columns} data={users} loading={isLoading} emptyMessage="No users found." />
      </div>

      <Modal isOpen={!!modal} onClose={() => setModal(null)}
        title={modal?.mode === 'edit' ? 'Edit User' : 'Add Admin User'} size="md"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
          <button className="btn btn-primary" form="user-form" type="submit" disabled={loading}>
            {loading ? <Spinner size={14} /> : null} {modal?.mode === 'edit' ? 'Save' : 'Create'}
          </button>
        </>}
      >
        <UserForm
          formId="user-form"
          data={modal?.data}
          roles={roles}
          isEdit={modal?.mode === 'edit'}
          onSubmit={(d) => {
            if (modal?.mode === 'edit') updateMutation.mutate({ id: modal.data.id, ...d })
            else createMutation.mutate(d)
          }}
        />
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete User" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
        </>}
      >
        <p>Delete user <strong>{deleteTarget?.username || deleteTarget?.email}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  )
}

function UserForm({ formId, data, roles, isEdit, onSubmit }) {
  const { register, handleSubmit, formState: { errors } } = useForm()
  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label required">Name</label>
          <input className={`form-control${errors.name ? ' error' : ''}`} defaultValue={data?.name || ''}
            {...register('name', { required: 'Name is required' })} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>
        <div className="form-group">
          <label className="form-label required">Username</label>
          <input className={`form-control${errors.username ? ' error' : ''}`} defaultValue={data?.username || ''}
            {...register('username', { required: 'Username is required' })} />
          {errors.username && <span className="form-error">{errors.username.message}</span>}
        </div>
        <div className="form-group">
          <label className="form-label required">Email</label>
          <input type="email" className={`form-control${errors.email ? ' error' : ''}`} defaultValue={data?.email || ''}
            {...register('email', { required: 'Email is required' })} />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>
        {!isEdit && (
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label required">Password</label>
            <input type="password" className={`form-control${errors.password ? ' error' : ''}`}
              {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Min 8 chars' } })} />
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Department</label>
          <select className="form-control" defaultValue={data?.role_id || ''} {...register('role_id')}>
            <option value="">Select department</option>
            {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
      </div>
    </form>
  )
}
