import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { ExternalLink } from 'lucide-react'
import { getPortfolios, updatePortfolio } from '../../api/portfolios'

const STATUS_LABELS = {
  0: { text: 'Awaiting Admin Approval', badge: 'badge-warning' },
  1: { text: 'Visible on Portfolio Page', badge: 'badge-success' },
  3: { text: 'Disapproved by Admin', badge: 'badge-danger' },
}

export default function Portfolios() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState('pending') // 'pending' | 'all'

  const { data, isLoading } = useQuery({
    queryKey: ['portfolios', filter],
    queryFn: () => getPortfolios(filter === 'pending' ? { status: 0 } : {}).then((r) => r.data?.data || []),
  })

  const portfolios = Array.isArray(data) ? data : []

  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => updatePortfolio(id, { status }),
    onSuccess: (_, { status }) => {
      toast.success(status === 1 ? 'Portfolio approved' : 'Portfolio disapproved')
      qc.invalidateQueries({ queryKey: ['portfolios'] })
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Action failed'),
  })

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Approve Student Portfolios</h2>
          <p className="page-subtitle">Review and approve student portfolio submissions</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
        <button
          className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('pending')}
        >
          Pending Portfolios
        </button>
        <button
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('all')}
        >
          All Portfolios
        </button>
      </div>

      {isLoading ? (
        <div className="card"><div className="empty-state"><p>Loading...</p></div></div>
      ) : portfolios.length === 0 ? (
        <div className="card"><div className="empty-state"><p>No portfolio submissions found.</p></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {portfolios.map((p) => {
            const statusInfo = STATUS_LABELS[p.status] || STATUS_LABELS[0]
            return (
              <div key={p.id} className="card">
                <div className="card-body">
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    {/* Image */}
                    {p.image && (
                      <img
                        src={`https://students.digitalworldtech.academy/uploads/students/images/${p.image}`}
                        alt={p.name}
                        style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 'var(--radius-md)', flexShrink: 0 }}
                        onError={(e) => { e.target.style.display = 'none' }}
                      />
                    )}

                    {/* Info */}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>{p.name}</div>
                      <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '2px' }}>
                        Course: <strong>{p.course_title}</strong>
                      </div>
                      {p.specification && (
                        <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '2px' }}>
                          Role/Skill: <strong>{p.specification}</strong>
                        </div>
                      )}
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                        Submitted: {p.created_on} &nbsp;|&nbsp; By: {p.student_username || p.student_email || '—'}
                      </div>
                      <span className={`badge ${statusInfo.badge}`} style={{ marginBottom: '10px', display: 'inline-block' }}>
                        {statusInfo.text}
                      </span>

                      {/* Project Link */}
                      {p.project_link && (
                        <div style={{ marginBottom: '10px' }}>
                          <a
                            href={p.project_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--color-primary)' }}
                          >
                            View Project Link <ExternalLink size={12} />
                          </a>
                        </div>
                      )}

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {p.status !== 1 && (
                          <button
                            className="btn btn-primary"
                            style={{ fontSize: '12px', padding: '5px 12px' }}
                            onClick={() => updateMutation.mutate({ id: p.id, status: 1 })}
                            disabled={updateMutation.isPending}
                          >
                            Approve
                          </button>
                        )}
                        {p.status !== 3 && (
                          <button
                            className="btn btn-danger"
                            style={{ fontSize: '12px', padding: '5px 12px' }}
                            onClick={() => updateMutation.mutate({ id: p.id, status: 3 })}
                            disabled={updateMutation.isPending}
                          >
                            Disapprove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
