import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ArrowLeft, Trophy, Trash2, Download } from 'lucide-react'
import { getResults, deleteResult, getLeaderboard } from '../../api/exams'
import Table from '../../components/UI/Table'
import Modal from '../../components/UI/Modal'
import { formatDate } from '../../utils/helpers'

export default function Results() {
  const { id: examId } = useParams()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('results')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: resultsData, isLoading: resultsLoading } = useQuery({
    queryKey: ['exam-results', examId],
    queryFn: () => getResults(examId).then((r) => r.data?.data || r.data),
    enabled: activeTab === 'results',
  })

  const { data: leaderboardData, isLoading: lbLoading } = useQuery({
    queryKey: ['exam-leaderboard', examId],
    queryFn: () => getLeaderboard(examId).then((r) => r.data?.data || r.data),
    enabled: activeTab === 'leaderboard',
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => deleteResult(id),
    onSuccess: () => {
      toast.success('Result deleted')
      queryClient.invalidateQueries({ queryKey: ['exam-results', examId] })
      setDeleteTarget(null)
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to delete'),
  })

  const results = Array.isArray(resultsData) ? resultsData : resultsData?.results || []
  const leaderboard = Array.isArray(leaderboardData) ? leaderboardData : leaderboardData?.leaderboard || []

  const resultColumns = [
    { key: 'name', label: 'Student', render: (v, r) => r.student_name || r.name || r.email || '—' },
    { key: 'email', label: 'Email', render: (v, r) => r.student_email || r.email || '—' },
    { key: 'score', label: 'Score', render: (v, r) => {
      const pct = r.score_percentage ?? r.percentage ?? (r.score && r.total ? Math.round(r.score / r.total * 100) : null)
      return (
        <span>
          {r.score ?? '—'}{r.total_questions ? `/${r.total_questions}` : ''}
          {pct !== null && <span style={{ color: 'var(--color-text-muted)', marginLeft: '6px' }}>({pct}%)</span>}
        </span>
      )
    }},
    { key: 'status', label: 'Result', render: (v, r) => {
      const passed = r.passed || r.status === 'passed'
      return <span className={`badge badge-${passed ? 'success' : 'danger'}`}>{passed ? 'Passed' : 'Failed'}</span>
    }},
    { key: 'submitted_at', label: 'Date', render: (v, r) => formatDate(v || r.created_at) },
    { key: 'id', label: '', render: (id, row) => (
      <button className="btn-icon danger" onClick={() => setDeleteTarget(row)} title="Delete">
        <Trash2 size={14} />
      </button>
    )},
  ]

  const lbColumns = [
    { key: 'rank', label: '#', render: (v, r, idx) => (
      <span style={{
        width: 26, height: 26, borderRadius: '50%',
        background: r.rank === 1 ? '#f59e0b' : r.rank === 2 ? '#94a3b8' : r.rank === 3 ? '#cd7c2e' : 'var(--color-bg)',
        color: r.rank <= 3 ? '#fff' : 'var(--color-text)',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 700, fontSize: '12px',
      }}>{r.rank || (results.indexOf(r) + 1)}</span>
    )},
    { key: 'name', label: 'Student', render: (v, r) => r.student_name || r.name || '—' },
    { key: 'score', label: 'Score', render: (v, r) => {
      const pct = r.score_percentage ?? r.percentage
      return <strong>{pct !== undefined && pct !== null ? `${pct}%` : (r.score ?? '—')}</strong>
    }},
    { key: 'duration_taken', label: 'Time', render: (v) => v ? `${v} min` : '—' },
  ]

  const exportCSV = () => {
    if (!results.length) return
    const headers = ['Name', 'Email', 'Score', 'Status', 'Date']
    const rows = results.map((r) => [
      r.student_name || r.name || '',
      r.student_email || r.email || '',
      r.score ?? '',
      r.passed ? 'Passed' : 'Failed',
      formatDate(r.submitted_at || r.created_at),
    ])
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `exam_results_${examId}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/exams" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '6px', textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Back to Exams
          </Link>
          <h2 className="page-title">Exam Results</h2>
        </div>
        <button className="btn btn-secondary" onClick={exportCSV}>
          <Download size={15} /> Export CSV
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="tabs" style={{ borderBottom: 'none', marginBottom: 0 }}>
            <button className={`tab-btn${activeTab === 'results' ? ' active' : ''}`} onClick={() => setActiveTab('results')}>
              Results ({results.length})
            </button>
            <button className={`tab-btn${activeTab === 'leaderboard' ? ' active' : ''}`} onClick={() => setActiveTab('leaderboard')}>
              <Trophy size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              Leaderboard
            </button>
          </div>
        </div>

        {activeTab === 'results' && (
          <Table columns={resultColumns} data={results} loading={resultsLoading} emptyMessage="No results yet." />
        )}
        {activeTab === 'leaderboard' && (
          <Table columns={lbColumns} data={leaderboard} loading={lbLoading} emptyMessage="No leaderboard data." />
        )}
      </div>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Result" size="sm"
        footer={<>
          <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(deleteTarget.id)}>Delete</button>
        </>}
      >
        <p>Delete this result record? This cannot be undone.</p>
      </Modal>
    </div>
  )
}
