import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, BookOpen, Users, GraduationCap, List } from 'lucide-react'
import toast from 'react-hot-toast'
import { getCourses, deleteCourse } from '../../api/courses'
import Table from '../../components/UI/Table'
import SearchInput from '../../components/UI/SearchInput'
import Pagination from '../../components/UI/Pagination'
import Modal from '../../components/UI/Modal'
import { formatDate, formatCurrency, truncate, getUploadUrl } from '../../utils/helpers'

export default function Courses() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const perPage = 20

  const { data, isLoading } = useQuery({
    queryKey: ['courses', { search, page }],
    queryFn: () => getCourses({ search, page, per_page: perPage }).then((r) => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteCourse(id),
    onSuccess: () => {
      toast.success('Course deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      setDeleteTarget(null)
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to delete course')
    },
  })

  const courses = data?.data || data?.courses || []
  const total = data?.total || data?.meta?.total || courses.length

  const columns = [
    {
      key: 'image',
      label: '',
      thStyle: { width: '60px' },
      render: (val, row) => (
        <div style={{
          width: 44, height: 44, borderRadius: '8px',
          background: 'var(--color-primary-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', flexShrink: 0,
        }}>
          {val
            ? <img src={getUploadUrl(`courses/images/${val}`)} alt={row.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none' }} />
            : <BookOpen size={18} color="var(--color-primary)" />}
        </div>
      ),
    },
    {
      key: 'title',
      label: 'Course Title',
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>{val}</div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
            {row.category || 'Uncategorized'}
          </div>
        </div>
      ),
    },
    { key: 'teacher', label: 'Instructor' },
    {
      key: 'amount',
      label: 'Price',
      render: (val) => formatCurrency(val),
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => (
        <span className={`badge badge-${val === 'Active' ? 'success' : 'gray'}`}>
          {val || 'Not Active'}
        </span>
      ),
    },
    {
      key: 'date',
      label: 'Created',
      render: (val) => formatDate(val),
    },
    {
      key: 'id',
      label: 'Actions',
      thStyle: { textAlign: 'right' },
      tdStyle: { textAlign: 'right' },
      render: (id, row) => (
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <Link to={`/courses/${id}/curriculum`} title="Curriculum" className="btn-icon">
            <List size={15} />
          </Link>
          <Link to={`/courses/${id}/members`} title="Members" className="btn-icon">
            <Users size={15} />
          </Link>
          <Link to={`/courses/${id}/edit`} title="Edit" className="btn-icon">
            <Pencil size={15} />
          </Link>
          <button
            className="btn-icon danger"
            title="Delete"
            onClick={() => setDeleteTarget(row)}
          >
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
          <h2 className="page-title">Courses</h2>
          <p className="page-subtitle">Manage all your courses</p>
        </div>
        <Link to="/courses/add" className="btn btn-primary">
          <Plus size={16} /> Add Course
        </Link>
      </div>

      <div className="card">
        <div className="card-header">
          <SearchInput
            value={search}
            onChange={(val) => { setSearch(val); setPage(1) }}
            placeholder="Search courses..."
          />
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
            {total} course{total !== 1 ? 's' : ''}
          </span>
        </div>
        <Table columns={columns} data={courses} loading={isLoading} emptyMessage="No courses found." />
        <div style={{ padding: '0 16px' }}>
          <Pagination page={page} total={total} perPage={perPage} onChange={setPage} />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Course"
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
            <button
              className="btn btn-danger"
              onClick={() => deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </>
        }
      >
        <p style={{ color: 'var(--color-text)', lineHeight: 1.6 }}>
          Are you sure you want to delete <strong>{deleteTarget?.title}</strong>?
          This action cannot be undone.
        </p>
      </Modal>
    </div>
  )
}
