import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { getExams, deleteExam, activateExam, deactivateExam } from '../../api/exams'
import Table from '../../components/UI/Table'
import Modal from '../../components/UI/Modal'

export default function Exams() {
  const qc = useQueryClient()
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['exams'],
    queryFn: () => getExams({ per_page: 100 }).then((r) => r.data),
  })

  const exams = data?.data || []

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }) => active ? deactivateExam(id) : activateExam(id),
    onSuccess: (_, { active }) => {
      toast.success(active ? 'Exam deactivated' : 'Exam activated')
      qc.invalidateQueries({ queryKey: ['exams'] })
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to update'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteExam(id),
    onSuccess: () => {
      toast.success('Exam deleted')
      qc.invalidateQueries({ queryKey: ['exams'] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to delete'),
  })

  const columns = [
    { key: 'title', label: 'Title', render: (v) => <strong>{v}</strong> },
    {
      key: 'is_active',
      label: 'Status',
      render: (v) => (
        <span className={`badge badge-${v == 1 ? 'success' : 'danger'}`}>
          {v == 1 ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    { key: 'token',    label: 'Token',    render: (v) => v || 'N/A' },
    { key: 'duration', label: 'Duration', render: (v) => v ? `${v} mins` : 'N/A' },
    {
      key: 'id',
      label: 'Actions',
      thStyle: { textAlign: 'right', minWidth: '420px' },
      tdStyle: { textAlign: 'right' },
      render: (id, row) => (
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {row.is_active == 1 ? (
            <button
              className="btn btn-secondary"
              style={{ fontSize: '12px', padding: '4px 8px' }}
              onClick={() => toggleMutation.mutate({ id, active: true })}
              disabled={toggleMutation.isPending}
            >
              Deactivate
            </button>
          ) : (
            <button
              className="btn btn-primary"
              style={{ fontSize: '12px', padding: '4px 8px' }}
              onClick={() => toggleMutation.mutate({ id, active: false })}
              disabled={toggleMutation.isPending}
            >
              Activate
            </button>
          )}
          <Link to={`/exams/${id}/questions`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px' }}>
            ➕ Add Question
          </Link>
          <Link to={`/exams/${id}/questions`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px' }}>
            Questions List
          </Link>
          <Link to={`/exams/${id}/results`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px' }}>
            📄 Results
          </Link>
          <Link to={`/exams/${id}/results`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px' }}>
            ⬇️ Export CSV
          </Link>
          <Link to={`/exams/${id}/results`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px' }}>
            🏆 Leaderboard
          </Link>
          <Link to={`/exams/${id}/results`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px' }}>
            📈 Analytics
          </Link>
          <Link to={`/exams/${id}/edit`} className="btn btn-secondary" style={{ fontSize: '12px', padding: '4px 8px', background: 'blue', color: '#fff', border: 'none' }}>
            Update Exam
          </Link>
          <button
            className="btn btn-danger"
            style={{ fontSize: '12px', padding: '4px 8px' }}
            onClick={() => setDeleteTarget(row)}
          >
            🗑️ Delete Exam
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Manage All Exams</h2>
          <p className="page-subtitle">Create and manage exams</p>
        </div>
        <Link to="/exams/create" className="btn btn-primary">
          <Plus size={16} /> Create New Exam
        </Link>
      </div>

      <div className="card">
        <Table columns={columns} data={exams} loading={isLoading} emptyMessage="No exams created yet." />
      </div>

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Exam"
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
            <button
              className="btn btn-danger"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(deleteTarget.id)}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </>
        }
      >
        <p>Are you sure you want to delete <strong>{deleteTarget?.title}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  )
}
