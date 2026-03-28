import { useState } from 'react'
import { Search } from 'lucide-react'
import api from '../../api/axios'
import { Spinner } from '../../components/UI/Loader'

const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
const CERT_GEN_URL = isLocal
  ? 'http://localhost/DW/legacy/config/generate_cert.php'
  : '/legacy/config/generate_cert.php'

export default function Certificates() {
  const [email, setEmail]           = useState('')
  const [results, setResults]       = useState([])
  const [student, setStudent]       = useState(null)
  const [loading, setLoading]       = useState(false)
  const [searched, setSearched]     = useState(false)
  const [selected, setSelected]     = useState(null)
  const [generating, setGenerating] = useState(false)
  const [certUrl, setCertUrl]       = useState(null)
  const [showModal, setShowModal]   = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setSearched(true)
    setSelected(null)
    setCertUrl(null)
    try {
      const res  = await api.get(`/students/certificate?email=${encodeURIComponent(email)}`)
      const data = res.data?.data || []
      setResults(data)
      setStudent(data[0] || null)
    } catch (err) {
      alert(err?.response?.data?.message || 'Search failed')
      setResults([])
      setStudent(null)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (!selected) { alert('Please select a course first.'); return }
    setGenerating(true)
    try {
      const res = await fetch(CERT_GEN_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId:   student.student_id,
          studentName: student.student_name,
          courseId:    selected.course_id,
          courseName:  selected.title,
        }),
      })
      const data = await res.json()
      if (data.status === 'success' && data.file) {
        // Convert relative path ../uploads/... to accessible URL
        const filename = data.file.split('/').pop()
        const fileUrl  = isLocal
          ? `http://localhost/DW/uploads/certificates/${filename}`
          : `/uploads/certificates/${filename}`
        setCertUrl(fileUrl)
        setShowModal(true)
        alert(data.message || 'Certificate generated successfully!')
      } else {
        alert(data.message || 'Certificate generation failed')
      }
    } catch (err) {
      console.error(err)
      alert('An error occurred while generating the certificate.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Generate Student Certificate</h2>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px', alignItems: 'start' }}>

        {/* ── Left Column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Search */}
          <div className="card">
            <div className="card-body">
              <form onSubmit={handleSearch} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="form-label">Search Student</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Enter student email..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <Spinner size={16} /> : <Search size={16} />} Search
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Student Info Card */}
          {searched && !loading && student && (
            <div className="card">
              <div className="card-body">
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: '50%', flexShrink: 0, overflow: 'hidden',
                    background: 'var(--color-primary-light)', color: 'var(--color-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '22px',
                  }}>
                    {student.student_image
                      ? <img
                          src={`https://students.digitalworldtech.academy/uploads/students/images/${student.student_image}`}
                          alt={student.student_name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.target.style.display = 'none' }}
                        />
                      : student.student_name?.[0]?.toUpperCase()
                    }
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '16px' }}>{student.student_name}</div>
                    <div style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{student.email}</div>
                    {student.mobile && (
                      <div style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{student.mobile}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Enrolled Courses */}
          {searched && !loading && results.length > 0 && (
            <div className="card">
              <div className="card-body">
                <h4 style={{ marginBottom: '12px', fontSize: '15px', fontWeight: 600 }}>Enrolled Courses</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {results.map((item, i) => {
                    const eligible = item.portfolio_status == 1
                    return (
                      <label
                        key={i}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '12px',
                          padding: '12px 16px', borderRadius: 'var(--radius-md)',
                          border: `1.5px solid ${selected?.course_id === item.course_id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                          background: selected?.course_id === item.course_id ? 'var(--color-primary-light)' : '',
                          cursor: eligible ? 'pointer' : 'not-allowed',
                          opacity: eligible ? 1 : 0.6,
                        }}
                      >
                        <input
                          type="radio"
                          name="course_selection"
                          disabled={!eligible}
                          checked={selected?.course_id === item.course_id}
                          onChange={() => setSelected(item)}
                          style={{ width: 'auto', flexShrink: 0 }}
                        />
                        <span style={{ flex: 1, fontSize: '14px', fontWeight: 500 }}>{item.title}</span>
                        {eligible
                          ? <span className="badge badge-success" style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>Eligible For Certificate</span>
                          : <span className="badge badge-danger"  style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>Not Eligible For Certificate</span>
                        }
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Not found */}
          {searched && !loading && results.length === 0 && (
            <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '14px 16px', borderRadius: 'var(--radius-md)', fontSize: '14px' }}>
              No student found with that email.
            </div>
          )}

          {/* Generate Button */}
          {results.length > 0 && (
            <button
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={generating || !selected}
              style={{ alignSelf: 'flex-start' }}
            >
              {generating ? <Spinner size={16} /> : null}
              {generating ? 'Generating...' : 'Generate Certificate'}
            </button>
          )}
        </div>

        {/* ── Right Column: Preview ── */}
        <div className="card" style={{ position: 'sticky', top: '12px' }}>
          <div className="card-body">
            <h4 style={{ marginBottom: '12px', fontSize: '15px', fontWeight: 600 }}>Certificate Preview</h4>
            <div
              style={{ position: 'relative', overflow: 'hidden', cursor: certUrl ? 'pointer' : 'default' }}
              onClick={() => certUrl && setShowModal(true)}
            >
              <iframe
                src={certUrl || 'http://localhost/DW/legacy/assets/certs/cert.pdf'}
                width="100%"
                height="200px"
                style={{ border: 'none', display: 'block', pointerEvents: 'none' }}
                title="Certificate Preview"
              />
            </div>
            <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '8px' }}>
              Click to preview
            </p>
          </div>
        </div>
      </div>

      {/* Full-size Modal */}
      {showModal && certUrl && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999,
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{ background: '#fff', borderRadius: '10px', padding: '24px', width: '70%', maxWidth: '90%', textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginBottom: '12px' }}>Certificate Generated 🎉</h3>
            <iframe
              src={`${certUrl}#zoom=page-width`}
              width="100%"
              height="400px"
              style={{ border: 'none' }}
              title="Certificate"
            />
            <button className="btn btn-secondary" style={{ marginTop: '16px' }} onClick={() => setShowModal(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
