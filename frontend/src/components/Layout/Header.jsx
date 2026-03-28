import { useLocation } from 'react-router-dom'
import { Menu, LogOut, Bell } from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import { getInitials } from '../../utils/helpers'

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/courses': 'Courses',
  '/courses/add': 'Add Course',
  '/exams': 'Exams',
  '/exams/create': 'Create Exam',
  '/students': 'Students',
  '/students/add': 'Add Student',
  '/students/portfolios': 'Portfolios',
  '/cohorts': 'Cohort Courses',
  '/cohorts/calls': 'Call Requests',
  '/cohorts/brochures': 'Brochure Requests',
  '/blog': 'Blog Posts',
  '/blog/add': 'Add Blog Post',
  '/events': 'Events',
  '/events/add': 'Add Event',
  '/testimonials': 'Testimonials',
  '/testimonials/add': 'Add Testimonial',
  '/newsletter': 'Newsletter',
  '/users': 'Users',
  '/roles': 'Roles',
  '/features': 'Features',
  '/api-keys': 'API Keys',
}

function getPageTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]
  // Dynamic routes
  if (/^\/courses\/\d+\/edit/.test(pathname)) return 'Edit Course'
  if (/^\/courses\/\d+\/curriculum/.test(pathname)) return 'Course Curriculum'
  if (/^\/courses\/\d+\/members/.test(pathname)) return 'Course Members'
  if (/^\/exams\/\d+\/edit/.test(pathname)) return 'Edit Exam'
  if (/^\/exams\/\d+\/questions/.test(pathname)) return 'Exam Questions'
  if (/^\/exams\/\d+\/results/.test(pathname)) return 'Exam Results'
  if (/^\/cohorts\/\w+/.test(pathname)) return 'Cohort Detail'
  if (/^\/blog\/\d+\/edit/.test(pathname)) return 'Edit Post'
  if (/^\/events\/\d+\/edit/.test(pathname)) return 'Edit Event'
  return 'Admin'
}

export default function Header({ collapsed, onToggleSidebar }) {
  const location = useLocation()
  const { user, logout } = useAuth()
  const pageTitle = getPageTitle(location.pathname)

  const headerStyle = {
    height: 'var(--header-height)',
    background: 'var(--color-white)',
    borderBottom: '1px solid var(--color-border)',
    display: 'flex',
    alignItems: 'center',
    padding: '0 24px',
    gap: '16px',
    flexShrink: 0,
    position: 'sticky',
    top: 0,
    zIndex: 50,
    boxShadow: 'var(--shadow-sm)',
  }

  return (
    <header style={headerStyle}>
      {/* Toggle */}
      <button className="btn-icon" onClick={onToggleSidebar} aria-label="Toggle sidebar">
        <Menu size={20} />
      </button>

      {/* Title */}
      <h1 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-text)', flex: 1 }}>
        {pageTitle}
      </h1>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* User info */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: 'var(--color-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: '13px', fontWeight: 700,
              flexShrink: 0,
            }}>
              {getInitials(user.username || user.name || 'Admin')}
            </div>
            <div style={{ lineHeight: 1.3 }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text)' }}>
                {user.username || user.name || 'Admin'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                {user.role || 'Administrator'}
              </div>
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          className="btn btn-secondary btn-sm"
          onClick={logout}
          style={{ marginLeft: '4px' }}
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </header>
  )
}
