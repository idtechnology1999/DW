import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { getStudents } from '../../api/students'
import Table from '../../components/UI/Table'
import SearchInput from '../../components/UI/SearchInput'
import Pagination from '../../components/UI/Pagination'

export default function Students() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const perPage = 20

  const { data, isLoading } = useQuery({
    queryKey: ['students', { search, page }],
    queryFn: () => getStudents({ search, page, per_page: perPage }).then((r) => r.data),
  })

  const students = data?.data || []
  const total    = data?.meta?.total || students.length

  const columns = [
    { key: 'id', label: 'S/N', thStyle: { width: 50 } },
    {
      key: 'username',
      label: 'Student Name',
      render: (v) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'var(--color-primary-light)', color: 'var(--color-primary)',
            fontWeight: 700, fontSize: '13px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            {v?.[0]?.toUpperCase() || '?'}
          </div>
          <span style={{ fontWeight: 600 }}>{v || '—'}</span>
        </div>
      ),
    },
    { key: 'email',        label: 'Email',        render: (v) => v || '—' },
    { key: 'student_type', label: 'Type', render: (v) => v || '—' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">All Students</h2>
          <p className="page-subtitle">All registered student accounts</p>
        </div>
        <Link to="/students/add" className="btn btn-primary">
          <Plus size={16} /> Add Student
        </Link>
      </div>

      <div className="card">
        <div className="card-header">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search students..." />
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
            {total} student{total !== 1 ? 's' : ''}
          </span>
        </div>
        <Table columns={columns} data={students} loading={isLoading} emptyMessage="No students found." />
        <div style={{ padding: '0 16px' }}>
          <Pagination page={page} total={total} perPage={perPage} onChange={setPage} />
        </div>
      </div>
    </div>
  )
}
