import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Send, Users, Mail } from 'lucide-react'
import { getSubscribers, sendNewsletter } from '../../api/newsletter'
import { Spinner } from '../../components/UI/Loader'

export default function Newsletter() {
  const [activeTab, setActiveTab] = useState('compose')

  const { data, isLoading } = useQuery({
    queryKey: ['newsletter-subscribers'],
    queryFn: () => getSubscribers().then((r) => r.data?.data || r.data),
  })

  const subscribers = Array.isArray(data) ? data : data?.subscribers || []
  const count = data?.total || subscribers.length

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const sendMutation = useMutation({
    mutationFn: (d) => sendNewsletter(d),
    onSuccess: () => {
      toast.success('Newsletter sent successfully!')
      reset()
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to send newsletter'),
  })

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Newsletter</h2>
          <p className="page-subtitle">Manage subscribers and send newsletters</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe' }}>
            <Users size={22} color="#3b82f6" />
          </div>
          <div className="stat-info">
            <h3>{isLoading ? '...' : count}</h3>
            <p>Total Subscribers</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7' }}>
            <Mail size={22} color="#22c55e" />
          </div>
          <div className="stat-info">
            <h3>{isLoading ? '...' : (data?.sent_count ?? '—')}</h3>
            <p>Newsletters Sent</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-btn${activeTab === 'compose' ? ' active' : ''}`} onClick={() => setActiveTab('compose')}>
          <Send size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Compose & Send
        </button>
        <button className={`tab-btn${activeTab === 'subscribers' ? ' active' : ''}`} onClick={() => setActiveTab('subscribers')}>
          <Users size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Subscribers ({count})
        </button>
      </div>

      {activeTab === 'compose' && (
        <div style={{ maxWidth: '720px' }}>
          <div className="card">
            <div className="card-header"><span className="card-title">Compose Newsletter</span></div>
            <div className="card-body">
              <form onSubmit={handleSubmit((d) => sendMutation.mutate(d))} noValidate>
                <div className="form-group">
                  <label className="form-label required">Subject Line</label>
                  <input
                    className={`form-control${errors.subject ? ' error' : ''}`}
                    placeholder="Enter email subject..."
                    {...register('subject', { required: 'Subject is required' })}
                  />
                  {errors.subject && <span className="form-error">{errors.subject.message}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Preview Text</label>
                  <input className="form-control" placeholder="Brief preview shown in inbox..." {...register('preview_text')} />
                </div>

                <div className="form-group">
                  <label className="form-label required">Email Content</label>
                  <textarea
                    className={`form-control${errors.content ? ' error' : ''}`}
                    rows={14}
                    placeholder="Write your newsletter content here (HTML supported)..."
                    style={{ fontFamily: 'monospace', fontSize: '13px', lineHeight: 1.7 }}
                    {...register('content', { required: 'Content is required' })}
                  />
                  {errors.content && <span className="form-error">{errors.content.message}</span>}
                </div>

                <div style={{
                  background: 'var(--color-info-light)',
                  border: '1px solid #bfdbfe',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px 14px',
                  marginBottom: '16px',
                  display: 'flex',
                  gap: '10px',
                  alignItems: 'flex-start',
                  fontSize: '13px',
                  color: '#1d4ed8',
                }}>
                  <Mail size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>This newsletter will be sent to <strong>{count}</strong> subscriber{count !== 1 ? 's' : ''}.</span>
                </div>

                <button type="submit" className="btn btn-primary" disabled={sendMutation.isPending}>
                  {sendMutation.isPending ? <Spinner size={16} /> : <Send size={15} />}
                  {sendMutation.isPending ? 'Sending...' : `Send to ${count} subscribers`}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'subscribers' && (
        <div className="card">
          {isLoading ? (
            <div className="empty-state"><Spinner size={28} /></div>
          ) : subscribers.length === 0 ? (
            <div className="empty-state"><p>No subscribers yet.</p></div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr>
                    {['#', 'Email'].map((h) => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid var(--color-border)', background: '#f8fafc' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((sub, i) => (
                    <tr key={sub.id || i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '10px 14px', color: 'var(--color-text-muted)' }}>{i + 1}</td>
                      <td style={{ padding: '10px 14px', fontWeight: 500 }}>{sub.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
