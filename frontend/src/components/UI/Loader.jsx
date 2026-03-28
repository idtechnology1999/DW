const spinnerStyle = (size) => ({
  width: size,
  height: size,
  border: `${size === 40 ? 3 : 2}px solid #e2e8f0`,
  borderTopColor: 'var(--color-primary)',
  borderRadius: '50%',
  animation: 'spin 0.7s linear infinite',
  display: 'inline-block',
})

export function Spinner({ size = 24 }) {
  return (
    <>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <span style={spinnerStyle(size)} role="status" aria-label="Loading" />
    </>
  )
}

export function PageLoader() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      gap: '12px',
    }}>
      <Spinner size={40} />
      <span style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>Loading...</span>
    </div>
  )
}

export default Spinner
