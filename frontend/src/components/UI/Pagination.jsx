import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page = 1, total = 0, perPage = 20, onChange }) {
  const totalPages = Math.ceil(total / perPage)
  if (totalPages <= 1) return null

  const from = (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)

  // Generate page numbers: show max 7 with ellipsis
  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const pages = []
    if (page <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i)
      pages.push('...')
      pages.push(totalPages)
    } else if (page >= totalPages - 3) {
      pages.push(1)
      pages.push('...')
      for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      pages.push('...')
      for (let i = page - 1; i <= page + 1; i++) pages.push(i)
      pages.push('...')
      pages.push(totalPages)
    }
    return pages
  }

  const btnBase = {
    minWidth: '34px',
    height: '34px',
    padding: '0 8px',
    border: '1.5px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--color-white)',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 500,
    color: 'var(--color-text)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition)',
  }

  const activeBtn = {
    ...btnBase,
    background: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
    color: '#fff',
    fontWeight: 600,
  }

  const disabledBtn = {
    ...btnBase,
    opacity: 0.4,
    cursor: 'not-allowed',
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 0',
      flexWrap: 'wrap',
      gap: '12px',
    }}>
      <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
        Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{total}</strong>
      </span>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <button
          style={page === 1 ? disabledBtn : btnBase}
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={15} />
        </button>

        {getPages().map((p, i) =>
          p === '...'
            ? <span key={`dots-${i}`} style={{ padding: '0 4px', color: 'var(--color-text-muted)' }}>…</span>
            : (
              <button
                key={p}
                style={p === page ? activeBtn : btnBase}
                onClick={() => onChange(p)}
                onMouseEnter={(e) => { if (p !== page) e.currentTarget.style.background = 'var(--color-bg)' }}
                onMouseLeave={(e) => { if (p !== page) e.currentTarget.style.background = 'var(--color-white)' }}
              >
                {p}
              </button>
            )
        )}

        <button
          style={page === totalPages ? disabledBtn : btnBase}
          disabled={page === totalPages}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
