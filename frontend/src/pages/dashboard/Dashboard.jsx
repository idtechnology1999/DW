import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { BookOpen, Users, ClipboardList, Layers, BookMarked, Calendar } from 'lucide-react'
import { getStats } from '../../api/dashboard'
import { PageLoader } from '../../components/UI/Loader'
import useAuth from '../../hooks/useAuth'

export default function Dashboard() {
  const { user } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => getStats().then((r) => r.data?.data),
  })

  const counts = data?.counts || {}
  const recentMembers = data?.recent_members || []

  if (isLoading) return <PageLoader />

  return (
    <div>

      {/* Welcome */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-text)' }}>
          Welcome {user?.username || 'Admin'}
        </h4>
      </div>

      {/* Two big widget cards — same as old dashboard */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '28px' }}>

        {/* Courses Card */}
        <Link to="/courses" style={{ textDecoration: 'none' }}>
          <div style={{
            background: 'linear-gradient(135deg, #4361ee, #3a0ca3)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px 24px',
            color: '#fff',
            cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>My Courses</h3>
              <BookOpen size={22} />
            </div>
            <div style={{ fontSize: '42px', fontWeight: 800, lineHeight: 1, marginBottom: '16px' }}>
              {counts.total_courses ?? 0}
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.25)', borderRadius: '2px', marginBottom: '10px' }}>
              <div style={{ height: '100%', width: '100%', background: '#fff', borderRadius: '2px' }} />
            </div>
            <span style={{ fontSize: '12px', opacity: 0.85 }}>See all your Courses</span>
          </div>
        </Link>

        {/* Members Card */}
        <Link to="/students" style={{ textDecoration: 'none' }}>
          <div style={{
            background: 'linear-gradient(135deg, #f72585, #b5179e)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px 24px',
            color: '#fff',
            cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>All Members</h3>
              <Users size={22} />
            </div>
            <div style={{ fontSize: '42px', fontWeight: 800, lineHeight: 1, marginBottom: '16px' }}>
              {counts.total_members ?? 0}
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.25)', borderRadius: '2px', marginBottom: '10px' }}>
              <div style={{ height: '100%', width: '100%', background: '#fff', borderRadius: '2px' }} />
            </div>
            <span style={{ fontSize: '12px', opacity: 0.85 }}>See all members</span>
          </div>
        </Link>

        {/* Exams Card */}
        <Link to="/exams" style={{ textDecoration: 'none' }}>
          <div style={{
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px 24px',
            color: '#fff',
            cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>Exams</h3>
              <ClipboardList size={22} />
            </div>
            <div style={{ fontSize: '42px', fontWeight: 800, lineHeight: 1, marginBottom: '16px' }}>
              {counts.total_exams ?? 0}
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.25)', borderRadius: '2px', marginBottom: '10px' }}>
              <div style={{ height: '100%', width: '100%', background: '#fff', borderRadius: '2px' }} />
            </div>
            <span style={{ fontSize: '12px', opacity: 0.85 }}>See all exams</span>
          </div>
        </Link>

        {/* Cohorts Card */}
        <Link to="/cohorts" style={{ textDecoration: 'none' }}>
          <div style={{
            background: 'linear-gradient(135deg, #06b6d4, #0e7490)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px 24px',
            color: '#fff',
            cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>Cohort Courses</h3>
              <Layers size={22} />
            </div>
            <div style={{ fontSize: '42px', fontWeight: 800, lineHeight: 1, marginBottom: '16px' }}>
              {counts.total_cohort_courses ?? 0}
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.25)', borderRadius: '2px', marginBottom: '10px' }}>
              <div style={{ height: '100%', width: '100%', background: '#fff', borderRadius: '2px' }} />
            </div>
            <span style={{ fontSize: '12px', opacity: 0.85 }}>See cohort courses</span>
          </div>
        </Link>

        {/* Blog Card */}
        <Link to="/blog" style={{ textDecoration: 'none' }}>
          <div style={{
            background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px 24px',
            color: '#fff',
            cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>Blog Posts</h3>
              <BookMarked size={22} />
            </div>
            <div style={{ fontSize: '42px', fontWeight: 800, lineHeight: 1, marginBottom: '16px' }}>
              {counts.total_blog_posts ?? 0}
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.25)', borderRadius: '2px', marginBottom: '10px' }}>
              <div style={{ height: '100%', width: '100%', background: '#fff', borderRadius: '2px' }} />
            </div>
            <span style={{ fontSize: '12px', opacity: 0.85 }}>See all posts</span>
          </div>
        </Link>

        {/* Events Card */}
        <Link to="/events" style={{ textDecoration: 'none' }}>
          <div style={{
            background: 'linear-gradient(135deg, #22c55e, #15803d)',
            borderRadius: 'var(--radius-lg)',
            padding: '28px 24px',
            color: '#fff',
            cursor: 'pointer',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>Events</h3>
              <Calendar size={22} />
            </div>
            <div style={{ fontSize: '42px', fontWeight: 800, lineHeight: 1, marginBottom: '16px' }}>
              {counts.total_events ?? 0}
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.25)', borderRadius: '2px', marginBottom: '10px' }}>
              <div style={{ height: '100%', width: '100%', background: '#fff', borderRadius: '2px' }} />
            </div>
            <span style={{ fontSize: '12px', opacity: 0.85 }}>See all events</span>
          </div>
        </Link>

      </div>

      {/* Recent Members */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Enrollments</span>
          <Link to="/students" style={{ fontSize: '13px', color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}>
            See all
          </Link>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {recentMembers.length === 0 ? (
            <p style={{ padding: '20px', color: 'var(--color-text-muted)', fontSize: '13px' }}>No recent enrollments.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Name', 'Email', 'Course', 'Date'].map((h) => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: 'var(--color-text-muted)', fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentMembers.map((m) => (
                  <tr key={m.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '10px 16px', fontWeight: 500 }}>{m.customer_name}</td>
                    <td style={{ padding: '10px 16px', color: 'var(--color-text-muted)' }}>{m.email}</td>
                    <td style={{ padding: '10px 16px' }}>{m.course_title || '—'}</td>
                    <td style={{ padding: '10px 16px', color: 'var(--color-text-muted)' }}>{m.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  )
}
