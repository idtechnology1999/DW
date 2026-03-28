import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard, BookOpen, GraduationCap, ClipboardList,
  Users, Layers, Building2, BookMarked, Calendar, MessageSquare,
  Mail, Shield, ChevronDown, ChevronRight, Briefcase, Star,
  Key, FileText, Phone
} from 'lucide-react'
import useAuth from '../../hooks/useAuth'

const NAV = [
  {
    key: null,
    label: 'Dashboard',
    icon: LayoutDashboard,
    to: '/',
  },
  {
    key: 'manage_courses',
    label: 'Courses',
    icon: BookOpen,
    children: [
      { label: 'All Courses',         to: '/courses' },
      { label: 'Add Course',          to: '/courses/add' },
      { label: 'Course Batches',      to: '/courses/batches' },
      { label: 'Batch Upload Files',  to: '/courses/batch-upload' },
    ],
  },
  {
    key: 'manage_exams',
    label: 'Exams',
    icon: ClipboardList,
    children: [
      { label: 'All Exams',    to: '/exams' },
      { label: 'Create Exam',  to: '/exams/create' },
    ],
  },
  {
    key: 'manage_students',
    label: 'Students',
    icon: GraduationCap,
    children: [
      { label: 'All Students',               to: '/students' },
      { label: 'Add Student',                to: '/students/add' },
      { label: 'Approve Student Portfolio',  to: '/students/portfolios' },
      { label: 'Student Certificate',        to: '/students/certificates' },
    ],
  },
  {
    key: 'manage_cohort_system',
    label: 'Cohort System',
    icon: Layers,
    children: [
      { label: 'All Cohorts',          to: '/cohorts' },
      { label: 'Cohort Courses',       to: '/cohorts/courses' },
      { label: 'Cohort Contents',      to: '/cohorts/contents' },
      { label: 'Cohort Testimonials',  to: '/cohorts/testimonials' },
      { label: 'Cohort Timelines',     to: '/cohorts/timelines' },
      { label: 'Cohort FAQs',          to: '/cohorts/faqs' },
      { label: 'Call Requests',        to: '/cohorts/calls' },
      { label: 'Brochure Requests',    to: '/cohorts/brochures' },
    ],
  },
  {
    key: 'manage_corporate',
    label: 'Corporate',
    icon: Building2,
    children: [
      { label: 'Corporate Enquires',  to: '/corporate' },
    ],
  },
  {
    key: 'manage_blog',
    label: 'Blog',
    icon: BookMarked,
    children: [
      { label: 'Posts',     to: '/blog' },
      { label: 'Add Post',  to: '/blog/add' },
    ],
  },
  {
    key: 'manage_events',
    label: 'Events',
    icon: Calendar,
    children: [
      { label: 'Events',      to: '/events' },
      { label: 'Add Event',   to: '/events/add' },
    ],
  },
  {
    key: 'manage_newsletter',
    label: 'Newsletter',
    icon: Mail,
    children: [
      { label: 'Subscribers',  to: '/newsletter' },
    ],
  },
  {
    key: 'manage_testimonials',
    label: 'Testimonials',
    icon: Star,
    children: [
      { label: 'Testimonials',      to: '/testimonials' },
      { label: 'Add Testimonial',   to: '/testimonials/add' },
    ],
  },
  {
    key: 'manage_admins',
    label: 'Admin Users',
    icon: Shield,
    children: [
      { label: 'All Admins',       to: '/users' },
      { label: 'All Features',     to: '/features' },
      { label: 'All Departments',  to: '/roles' },
      { label: 'Department Keys',  to: '/api-keys' },
      { label: 'Add Admin User',   to: '/users/add' },
      { label: 'Add Department',   to: '/roles/add' },
    ],
  },
]

export default function Sidebar({ collapsed }) {
  const { hasFeature, user } = useAuth()
  const location = useLocation()
  const [openGroups, setOpenGroups] = useState(() => {
    // Auto-open groups that match current path
    const open = {}
    NAV.forEach((item) => {
      if (item.children) {
        const isActive = item.children.some((c) => location.pathname.startsWith(c.to))
        if (isActive) open[item.label] = true
      }
    })
    return open
  })

  const toggleGroup = (label) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }))
  }

  const sidebarStyle = {
    width: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
    minWidth: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
    height: '100vh',
    background: 'var(--color-sidebar-bg)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    zIndex: 100,
    transition: 'width 0.25s ease',
    overflow: 'hidden',
  }

  const logoStyle = {
    padding: collapsed ? '18px 16px' : '18px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexShrink: 0,
  }

  const navStyle = {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
    padding: '12px 0',
  }

  const groupLabelStyle = {
    fontSize: '10px',
    fontWeight: 700,
    color: 'rgba(168,176,200,0.5)',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    padding: '10px 20px 4px',
    whiteSpace: 'nowrap',
    display: collapsed ? 'none' : 'block',
  }

  const itemStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: collapsed ? '10px 18px' : '9px 20px',
    color: isActive ? '#fff' : 'var(--color-sidebar-text)',
    background: isActive ? 'var(--color-primary)' : 'transparent',
    borderRadius: '0',
    cursor: 'pointer',
    transition: 'var(--transition)',
    fontSize: '14px',
    fontWeight: isActive ? 600 : 400,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    width: '100%',
    border: 'none',
    textAlign: 'left',
  })

  const subItemStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: collapsed ? '8px 18px' : '7px 20px 7px 42px',
    color: isActive ? '#fff' : 'var(--color-sidebar-text)',
    background: isActive ? 'rgba(67,97,238,0.85)' : 'transparent',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: isActive ? 600 : 400,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
    transition: 'var(--transition)',
    borderRadius: '0',
  })

  const isGroupActive = (item) => {
    if (!item.children) return false
    return item.children.some((c) => {
      if (c.to === '/') return location.pathname === '/'
      return location.pathname.startsWith(c.to)
    })
  }

  const visibleItems = NAV.filter((item) => {
    if (!item.key) return true
    return hasFeature(item.key)
  })

  return (
    <aside style={sidebarStyle}>
      {/* Logo */}
      <div style={logoStyle}>
        <div style={{
          width: 32, height: 32, borderRadius: '8px',
          background: 'var(--color-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>DW</span>
        </div>
        {!collapsed && (
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: '14px', lineHeight: 1.2 }}>Digital World</div>
            <div style={{ color: 'var(--color-sidebar-text)', fontSize: '11px' }}>Admin Panel</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={navStyle}>
        {visibleItems.map((item) => {
          const Icon = item.icon
          const groupActive = isGroupActive(item)

          if (item.children) {
            const isOpen = openGroups[item.label]
            return (
              <div key={item.label}>
                <button
                  style={{
                    ...itemStyle(groupActive),
                    justifyContent: 'space-between',
                  }}
                  onClick={() => toggleGroup(item.label)}
                  onMouseEnter={(e) => {
                    if (!groupActive) e.currentTarget.style.background = 'var(--color-sidebar-hover)'
                    if (!groupActive) e.currentTarget.style.color = '#fff'
                  }}
                  onMouseLeave={(e) => {
                    if (!groupActive) e.currentTarget.style.background = 'transparent'
                    if (!groupActive) e.currentTarget.style.color = 'var(--color-sidebar-text)'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Icon size={18} strokeWidth={1.8} style={{ flexShrink: 0 }} />
                    {!collapsed && item.label}
                  </span>
                  {!collapsed && (isOpen
                    ? <ChevronDown size={14} />
                    : <ChevronRight size={14} />)}
                </button>

                {(isOpen || collapsed) && (
                  <div style={{
                    background: collapsed ? 'transparent' : 'rgba(0,0,0,0.15)',
                    display: collapsed ? 'none' : 'block',
                  }}>
                    {item.children.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        style={({ isActive }) => subItemStyle(isActive)}
                        onMouseEnter={(e) => {
                          const isActive = location.pathname === child.to || (child.to !== '/' && location.pathname.startsWith(child.to))
                          if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.07)'
                          if (!isActive) e.currentTarget.style.color = '#fff'
                        }}
                        onMouseLeave={(e) => {
                          const isActive = location.pathname === child.to || (child.to !== '/' && location.pathname.startsWith(child.to))
                          if (!isActive) e.currentTarget.style.background = 'transparent'
                          if (!isActive) e.currentTarget.style.color = 'var(--color-sidebar-text)'
                        }}
                      >
                        <span style={{
                          width: 5, height: 5,
                          borderRadius: '50%',
                          background: 'currentColor',
                          display: 'inline-block',
                          flexShrink: 0,
                        }} />
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            )
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              style={({ isActive }) => itemStyle(isActive)}
              onMouseEnter={(e) => {
                const isActive = item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to)
                if (!isActive) e.currentTarget.style.background = 'var(--color-sidebar-hover)'
                if (!isActive) e.currentTarget.style.color = '#fff'
              }}
              onMouseLeave={(e) => {
                const isActive = item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to)
                if (!isActive) e.currentTarget.style.background = 'transparent'
                if (!isActive) e.currentTarget.style.color = 'var(--color-sidebar-text)'
              }}
            >
              <Icon size={18} strokeWidth={1.8} style={{ flexShrink: 0 }} />
              {!collapsed && item.label}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      {!collapsed && user && (
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexShrink: 0,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <span style={{ color: '#fff', fontSize: '12px', fontWeight: 700 }}>
              {(user.username || user.name || 'U')[0].toUpperCase()}
            </span>
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ color: '#fff', fontSize: '13px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.username || user.name}
            </div>
            <div style={{ color: 'var(--color-sidebar-text)', fontSize: '11px' }}>
              {user.role || 'Admin'}
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
