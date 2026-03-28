import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Plus, ArrowLeft, Users } from 'lucide-react'
import { getCourseMembers, addCourseMember } from '../../api/courses'
import Table from '../../components/UI/Table'
import Modal from '../../components/UI/Modal'
import { formatDate } from '../../utils/helpers'
import { Spinner } from '../../components/UI/Loader'

export default function Members() {
  const { id: courseId } = useParams()
  const queryClient = useQueryClient()
  const [addModal, setAddModal] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['course-members', courseId],
    queryFn: () => getCourseMembers(courseId).then((r) => r.data?.data || r.data),
  })

  const addMutation = useMutation({
    mutationFn: (d) => addCourseMember(courseId, d),
    onSuccess: () => {
      toast.success('Member added successfully')
      queryClient.invalidateQueries({ queryKey: ['course-members', courseId] })
      setAddModal(false)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to add member'),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const members = Array.isArray(data) ? data : data?.members || []

  const columns = [
    { key: 'name', label: 'Name', render: (v, r) => r.name || r.fullname || `${r.first_name || ''} ${r.last_name || ''}`.trim() || '—' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone', render: (v) => v || '—' },
    { key: 'created_at', label: 'Date Added', render: (v) => formatDate(v) },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/courses" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '6px', textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Back to Courses
          </Link>
          <h2 className="page-title">Course Members</h2>
          <p className="page-subtitle">{members.length} enrolled student{members.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setAddModal(true)}>
          <Plus size={16} /> Add Member
        </button>
      </div>

      <div className="card">
        <Table columns={columns} data={members} loading={isLoading} emptyMessage="No members enrolled yet." />
      </div>

      <Modal
        isOpen={addModal}
        onClose={() => setAddModal(false)}
        title="Add Course Member"
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setAddModal(false)}>Cancel</button>
            <button className="btn btn-primary" form="add-member-form" type="submit" disabled={addMutation.isPending}>
              {addMutation.isPending ? <Spinner size={14} /> : null} Add Member
            </button>
          </>
        }
      >
        <form id="add-member-form" onSubmit={handleSubmit((d) => { addMutation.mutate(d); })} noValidate>
          <div className="form-group">
            <label className="form-label required">Email Address</label>
            <input
              className={`form-control${errors.email ? ' error' : ''}`}
              placeholder="student@example.com"
              {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })}
            />
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Note / Access Code</label>
            <input className="form-control" placeholder="Optional note" {...register('note')} />
          </div>
        </form>
      </Modal>
    </div>
  )
}
