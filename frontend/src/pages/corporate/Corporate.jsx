import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import Table from '../../components/UI/Table'
import SearchInput from '../../components/UI/SearchInput'
import Pagination from '../../components/UI/Pagination'
import Modal from '../../components/UI/Modal'
import { Spinner } from '../../components/UI/Loader'

const getCorporate = (params) => api.get('/corporate', { params }).then(r => r.data)

const MAILER_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost/DW/legacy/config/corporate_mailer.php'
  : '/legacy/config/corporate_mailer.php'

function exportCSV(items) {
  const headers = ['S/N','Company Name','Contact Person','Email','Phone','Industry','Address','Training Category','Mode Of Training','Contact Method','Preferred Call Date','Comment','Created On']
  const rows = items.map((item, i) => [
    i + 1,
    item.companyName || '',
    item.contactPerson || '',
    item.email || '',
    item.phoneNumber || '',
    item.industry || '',
    item.address || '',
    item.trainingCategory || '',
    item.modeOfTraining || '',
    item.contactMethod || '',
    item.preferredCallDate || '',
    item.comments || '',
    item.createdAt || '',
  ])
  const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = 'corporate-enquiries.csv'; a.click()
  URL.revokeObjectURL(url)
}

export default function Corporate() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [emailModal, setEmailModal] = useState(false)
  const [sending, setSending] = useState(false)
  const perPage = 10

  const { data, isLoading } = useQuery({
    queryKey: ['corporate', { search, page }],
    queryFn: () => getCorporate({ search, page, per_page: perPage }),
  })

  const rows  = data?.data || []
  const total = data?.meta?.total || rows.length

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const sendEmail = async (formData) => {
    setSending(true)
    try {
      const body = new FormData()
      body.append('subject', formData.subject)
      body.append('newsletter', formData.message)
      const res = await fetch(MAILER_URL, { method: 'POST', body })
      const text = await res.text()
      let parsed
      try { parsed = JSON.parse(text) } catch { parsed = null }
      if (parsed?.success || (res.ok && text.toLowerCase().includes('success'))) {
        toast.success('Emails sent successfully')
        setEmailModal(false)
        reset()
      } else {
        toast.error(parsed?.message || text || 'Failed to send emails')
      }
    } catch {
      toast.error('Failed to send emails')
    } finally {
      setSending(false)
    }
  }

  const columns = [
    { key: 'companyName',       label: 'Company Name',       render: (v) => v || '—' },
    { key: 'contactPerson',     label: 'Contact Person',     render: (v) => v || '—' },
    { key: 'email',             label: 'Email',              render: (v) => v || '—' },
    { key: 'phoneNumber',       label: 'Phone',              render: (v) => v || '—' },
    { key: 'industry',          label: 'Industry',           render: (v) => v || '—' },
    { key: 'address',           label: 'Address',            render: (v) => v || '—' },
    { key: 'trainingCategory',  label: 'Training Category',  render: (v) => v ? String(v).replace(/[\[\]"]/g,'') : '—' },
    { key: 'modeOfTraining',    label: 'Mode Of Training',   render: (v) => v || '—' },
    { key: 'contactMethod',     label: 'Contact Method',     render: (v) => v || '—' },
    { key: 'preferredCallDate', label: 'Preferred Call Date',render: (v) => v || '—' },
    { key: 'comments',          label: 'Comment',            render: (v) => v || '—' },
    { key: 'createdAt',         label: 'Created On',         render: (v) => v || '—' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Corporate Enquiries</h2>
          <p className="page-subtitle">{total} record{total !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary" onClick={() => exportCSV(rows)} disabled={rows.length === 0}>
            Export to Excel
          </button>
          <button className="btn btn-primary" onClick={() => setEmailModal(true)}>
            Send Mails
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search enquiries..." />
        </div>
        <Table columns={columns} data={rows} loading={isLoading} emptyMessage="No enquiries found." />
        <div style={{ padding: '0 16px' }}>
          <Pagination page={page} total={total} perPage={perPage} onChange={setPage} />
        </div>
      </div>

      <Modal isOpen={emailModal} onClose={() => { setEmailModal(false); reset() }} title="Send Email to Corporate Enquirers" size="md"
        footer={<>
          <button className="btn btn-secondary" onClick={() => { setEmailModal(false); reset() }}>Cancel</button>
          <button className="btn btn-primary" form="corporate-email-form" type="submit" disabled={sending}>
            {sending ? <Spinner size={14} /> : null} Send Bulk Mail
          </button>
        </>}
      >
        <form id="corporate-email-form" onSubmit={handleSubmit(sendEmail)} noValidate>
          <div style={{ marginBottom: '12px', padding: '8px 12px', background: 'var(--color-bg-subtle)', borderRadius: '6px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
            From: contactdigitalworldnow@gmail.com
          </div>
          <div className="form-group">
            <label className="form-label required">Subject</label>
            <input className={`form-control${errors.subject ? ' error' : ''}`}
              {...register('subject', { required: 'Subject is required' })} />
            {errors.subject && <p className="form-error">{errors.subject.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label required">Message</label>
            <textarea className={`form-control${errors.message ? ' error' : ''}`} rows={8}
              {...register('message', { required: 'Message is required' })} />
            {errors.message && <p className="form-error">{errors.message.message}</p>}
          </div>
        </form>
      </Modal>
    </div>
  )
}
