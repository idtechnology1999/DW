import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'

export default function SearchInput({
  value = '',
  onChange,
  placeholder = 'Search...',
  debounceMs = 350,
  style = {},
}) {
  const [local, setLocal] = useState(value)
  const timer = useRef(null)

  // Sync if parent value changes (e.g. on reset)
  useEffect(() => { setLocal(value) }, [value])

  const handleChange = (e) => {
    const val = e.target.value
    setLocal(val)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onChange(val), debounceMs)
  }

  const handleClear = () => {
    setLocal('')
    clearTimeout(timer.current)
    onChange('')
  }

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', ...style }}>
      <Search
        size={16}
        style={{
          position: 'absolute',
          left: '10px',
          color: 'var(--color-text-muted)',
          pointerEvents: 'none',
        }}
      />
      <input
        type="text"
        value={local}
        onChange={handleChange}
        placeholder={placeholder}
        className="form-control"
        style={{
          paddingLeft: '34px',
          paddingRight: local ? '30px' : '12px',
          width: '100%',
          minWidth: '220px',
        }}
      />
      {local && (
        <button
          onClick={handleClear}
          style={{
            position: 'absolute',
            right: '8px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-text-muted)',
            display: 'flex',
            alignItems: 'center',
            padding: 0,
          }}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}
