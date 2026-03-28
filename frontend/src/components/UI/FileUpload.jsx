import { useState, useRef } from 'react'
import { Upload, X, CheckCircle, Image } from 'lucide-react'
import { uploadFile } from '../../api/upload'
import { Spinner } from './Loader'

export default function FileUpload({
  type = 'general',
  accept = 'image/*',
  onUploaded,
  label = 'Click or drag to upload',
  currentUrl = '',
  className = '',
}) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(currentUrl)
  const [error, setError] = useState('')
  const inputRef = useRef()

  const handleFile = async (file) => {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const res = await uploadFile(file, type)
      const url = res.data?.url || res.data?.data?.url || ''
      setPreview(url)
      if (onUploaded) onUploaded(url)
    } catch (err) {
      setError(err?.response?.data?.message || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const containerStyle = {
    border: `2px dashed ${dragging ? 'var(--color-primary)' : 'var(--color-border)'}`,
    borderRadius: 'var(--radius-md)',
    padding: '24px',
    textAlign: 'center',
    cursor: 'pointer',
    background: dragging ? 'var(--color-primary-light)' : '#fafafa',
    transition: 'var(--transition)',
    position: 'relative',
  }

  return (
    <div className={className}>
      <div
        style={containerStyle}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !uploading && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {uploading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <Spinner size={28} />
            <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Uploading...</span>
          </div>
        ) : preview ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
            <img src={preview} alt="Preview" style={{ maxHeight: '120px', maxWidth: '100%', borderRadius: '6px', objectFit: 'cover' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-success)', fontSize: '13px' }}>
              <CheckCircle size={14} /> Uploaded — click to replace
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', color: 'var(--color-text-muted)' }}>
            <Upload size={28} strokeWidth={1.5} />
            <span style={{ fontSize: '13px' }}>{label}</span>
            <span style={{ fontSize: '11px', opacity: 0.7 }}>Accepts: {accept}</span>
          </div>
        )}
      </div>

      {error && (
        <p style={{ fontSize: '12px', color: 'var(--color-danger)', marginTop: '6px' }}>{error}</p>
      )}

      {preview && !uploading && (
        <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {preview}
          </span>
          <button
            className="btn-icon danger"
            onClick={(e) => { e.stopPropagation(); setPreview(''); if (onUploaded) onUploaded('') }}
            title="Remove"
            type="button"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
