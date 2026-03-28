import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { getCallRequests } from '../../api/cohorts'
import Table from '../../components/UI/Table'
import Pagination from '../../components/UI/Pagination'
import SearchInput from '../../components/UI/SearchInput'
import Modal from '../../components/UI/Modal'
import { Spinner } from '../../components/UI/Loader'

const MAILER_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost/DW/legacy/config/course_advisor_mailer.php'
  : '/legacy/config/course_advisor_mailer.php'

function exportCSV(items) {
  const headers = ['S/N', 'First Name', 'Last Name', 'Email', 'Phone', 'Location', 'Preferred Course', 'Past Training', 'Goals', 'Contact Source', 'Available Time', 'Contact', 'Created On']
  const rows = items.map((item, i) => [
    i + 1,
    item.firstname || '',
    item.lastname || '',
    item.email || '',
    item.phone || '',
    item.location || '',
    item.preferred_course || '',
    item.past_training || '',
    item.goals || '',
    item.contact_source || '',
    item.available_time || '',
    item.contact || '',
    item.created_on || '',
  ])
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a'); a.href = url; a.download = 'call-requests.csv'; a.click()
  URL.revokeObjectURL(url)
}

export default function CallRequests() {
  const [search, setSearch]         = useState('')
  const [page, setPage]             = useState(1)
  const [emailModal, setEmailModal] = useState(false)
  const [sending, setSending]       = useState(false)
  const perPage = 20

  const { data, isLoading } = useQuery({
    queryKey: ['call-requests', { search, page }],
    queryFn: () => getCallRequests({ search, page, per_page: perPage }).then((r) => r.data),
  })

  const requests = data?.data || []
  const total    = data?.meta?.total || requests.length

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const sendEmail = async (formData) => {
    setSending(true)
    try {
      const body = new FormData()
      body.append('subject', formData.subject)
      body.append('newsletter', formData.message)
      const res = await fetch(MAILER_URL, { method: 'POST', body })
      const text = await res.text()
      if (res.ok && text.toLowerCase().includes('success')) {
        toast.success('Email sent successfully')
        setEmailModal(false)
        reset()
      } else {
        toast.error(text || 'Failed to send email')
      }
    } catch {
      toast.error('Failed to send email')
    } finally {
      setSending(false)
    }
  }

  const columns = [
    {
      key: 'firstname',
      label: 'Name',
      render: (v, r) => `${r.firstname || ''} ${r.lastname || ''}`.trim() || '—',
    },
    { key: 'email',            label: 'Email',            render: (v) => v || '—' },
    { key: 'phone',            label: 'Phone',            render: (v) => v || '—' },
    { key: 'location',         label: 'Location',         render: (v) => v || '—' },
    { key: 'preferred_course', label: 'Preferred Course', render: (v) => v || '—' },
    { key: 'available_time',   label: 'Available Time',   render: (v) => v || '—' },
    { key: 'contact_source',   label: 'Contact Source',   render: (v) => v || '—' },
    { key: 'created_on',       label: 'Requested',        render: (v) => v || '—' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Course Advisor Requests</h2>
          <p className="page-subtitle">{total} request{total !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary" onClick={() => exportCSV(requests)} disabled={requests.length === 0}>
            Export to Excel
          </button>
          <button className="btn btn-primary" onClick={() => setEmailModal(true)}>
            Send Email
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search requests..." />
        </div>
        <Table columns={columns} data={requests} loading={isLoading} emptyMessage="No call requests found." />
        <div style={{ padding: '0 16px' }}>
          <Pagination page={page} total={total} perPage={perPage} onChange={setPage} />
        </div>
      </div>

      <Modal isOpen={emailModal} onClose={() => { setEmailModal(false); reset() }} title="Send Email to Course Advisor Subscribers" size="md"
        footer={<>
          <button className="btn btn-secondary" onClick={() => { setEmailModal(false); reset() }}>Cancel</button>
          <button className="btn btn-primary" form="advisor-email-form" type="submit" disabled={sending}>
            {sending ? <Spinner size={14} /> : null} Send Email
          </button>
        </>}
      >
        <form id="advisor-email-form" onSubmit={handleSubmit(sendEmail)} noValidate>
          <div className="form-group">
            <label className="form-label required">Subject</label>
            <input
              className={`form-control${errors.subject ? ' error' : ''}`}
              {...register('subject', { required: 'Subject is required' })}
            />
            {errors.subject && <p className="form-error">{errors.subject.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label required">Message</label>
            <textarea
              className={`form-control${errors.message ? ' error' : ''}`}
              rows={8}
              {...register('message', { required: 'Message is required' })}
            />
            {errors.message && <p className="form-error">{errors.message.message}</p>}
          </div>
        </form>
      </Modal>
    </div>
  )
}
