import { useState, useRef } from 'react'
import { UploadCloud, CheckCircle, XCircle, File } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api/axios'

export default function BatchUpload() {
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  const ACCEPTED = ['mp4', 'mp3', 'mov', 'mkv', 'pdf', 'csv', 'xls', 'xlsx', 'doc', 'docx', 'ppt', 'pptx', 'zip']

  const processFiles = (fileList) => {
    const newFiles = Array.from(fileList).map(f => ({
      id: Math.random().toString(36).slice(2),
      file: f,
      name: f.name,
      size: f.size,
      status: 'pending', // pending | uploading | done | error
      url: '',
    }))
    setFiles(prev => [...prev, ...newFiles])
    newFiles.forEach(uploadFile)
  }

  const uploadFile = async (fileItem) => {
    setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: 'uploading' } : f))
    const form = new FormData()
    form.append('file', fileItem.file)
    form.append('type', 'batch')
    try {
      const res = await api.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      const url = res.data?.data?.url || ''
      setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: 'done', url } : f))
      toast.success(`${fileItem.name} uploaded`)
    } catch (e) {
      setFiles(prev => prev.map(f => f.id === fileItem.id ? { ...f, status: 'error' } : f))
      toast.error(`Failed to upload ${fileItem.name}`)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    processFiles(e.dataTransfer.files)
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Batch Upload Files</h2>
          <p className="page-subtitle">Upload videos and files for course lectures</p>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
            Maximum file size: <strong>750MB</strong> &nbsp;|&nbsp;
            Supported: <strong>MP4, MP3, MOV, MKV, PDF, CSV, XLS, DOC, PPT, ZIP</strong>
          </p>

          {/* Drop Zone */}
          <div
            onDrop={onDrop}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onClick={() => inputRef.current?.click()}
            style={{
              border: `2px dashed ${dragging ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '48px 24px',
              textAlign: 'center',
              cursor: 'pointer',
              background: dragging ? 'var(--color-primary-light)' : 'var(--color-bg)',
              transition: 'var(--transition)',
              marginBottom: '24px',
            }}
          >
            <UploadCloud size={40} color="var(--color-primary)" style={{ marginBottom: '12px' }} />
            <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '6px' }}>Drag & Drop to Upload Files</div>
            <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '12px' }}>or</div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={(e) => { e.stopPropagation(); inputRef.current?.click() }}
            >
              Browse Files
            </button>
            <input
              ref={inputRef}
              type="file"
              multiple
              hidden
              accept={ACCEPTED.map(e => `.${e}`).join(',')}
              onChange={(e) => processFiles(e.target.files)}
            />
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {files.map(f => (
                <div key={f.id} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                  background: 'var(--color-bg)', border: '1px solid var(--color-border)',
                }}>
                  <File size={18} color="var(--color-primary)" style={{ flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{formatSize(f.size)}</div>
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    {f.status === 'uploading' && <span style={{ fontSize: '12px', color: 'var(--color-primary)' }}>Uploading...</span>}
                    {f.status === 'done' && <CheckCircle size={18} color="#22c55e" />}
                    {f.status === 'error' && <XCircle size={18} color="#ef4444" />}
                    {f.status === 'pending' && <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Pending</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
