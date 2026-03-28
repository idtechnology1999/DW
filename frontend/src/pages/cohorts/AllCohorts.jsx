import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getCohorts } from '../../api/cohorts'
import Table from '../../components/UI/Table'
import SearchInput from '../../components/UI/SearchInput'
import Pagination from '../../components/UI/Pagination'
import { BookOpen } from 'lucide-react'

const IMG_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost/DW/uploads/cohort-courses/images/'
  : '/uploads/cohort-courses/images/'

export default function AllCohorts() {
  const [search, setSearch] = useState('')
  const [page, setPage]     = useState(1)
  const perPage = 20

  const { data, isLoading } = useQuery({
    queryKey: ['cohorts', { search, page }],
    queryFn: () => getCohorts({ search, page, per_page: perPage }).then((r) => r.data),
  })

  const cohorts = data?.data || []
  const total   = data?.meta?.total || cohorts.length

  const columns = [
    {
      key: 'image',
      label: '',
      thStyle: { width: 56 },
      render: (val, row) => (
        <div style={{
          width: 44, height: 44, borderRadius: '8px',
          background: 'var(--color-primary-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', flexShrink: 0,
        }}>
          {val
            ? <img src={`${IMG_BASE}${val}`} alt={row.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none' }} />
            : <BookOpen size={18} color="var(--color-primary)" />}
        </div>
      ),
    },
    {
      key: 'title',
      label: 'Course Title',
      render: (val, row) => (
        <Link to={`/cohorts/${row.id}`} style={{ fontWeight: 600, color: 'var(--color-primary)', textDecoration: 'none' }}>
          {val}
        </Link>
      ),
    },
    { key: 'schedule', label: 'Schedule',  render: (v) => v || '—' },
    { key: 'duration', label: 'Duration',  render: (v) => v || '—' },
    {
      key: 'status',
      label: 'Status',
      render: (v) => (
        <span className={`badge badge-${v == 1 ? 'success' : 'danger'}`}>
          {v == 1 ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">All Cohorts</h2>
          <p className="page-subtitle">Overview of all cohort courses</p>
        </div>
        <Link to="/cohorts/courses" className="btn btn-primary">
          Manage Cohort Courses
        </Link>
      </div>

      <div className="card">
        <div className="card-header">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search cohorts..." />
          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
            {total} cohort{total !== 1 ? 's' : ''}
          </span>
        </div>
        <Table columns={columns} data={cohorts} loading={isLoading} emptyMessage="No cohort courses found." />
        <div style={{ padding: '0 16px' }}>
          <Pagination page={page} total={total} perPage={perPage} onChange={setPage} />
        </div>
      </div>
    </div>
  )
}
