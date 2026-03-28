/**
 * Build an absolute URL for uploaded files, works on both dev and production.
 * @param {string} path  e.g. 'courses/images/photo.jpg'
 * @returns {string}
 */
export function getUploadUrl(path) {
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  const base = isLocal ? 'http://localhost/DW/uploads' : '/uploads'
  return `${base}/${path}`
}

/**
 * Format a date string or Date object to a readable format.
 * @param {string|Date} date
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string}
 */
export function formatDate(date, options = {}) {
  if (!date) return '—'
  const d = typeof date === 'string' ? new Date(date) : date
  if (isNaN(d.getTime())) return '—'
  const defaults = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }
  return new Intl.DateTimeFormat('en-GB', defaults).format(d)
}

/**
 * Format a number as currency (NGN by default).
 * @param {number|string} amount
 * @param {string} currency
 * @returns {string}
 */
export function formatCurrency(amount, currency = 'NGN') {
  const num = parseFloat(amount)
  if (isNaN(num)) return '—'
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(num)
}

/**
 * Truncate a string to a given length.
 * @param {string} str
 * @param {number} len
 * @returns {string}
 */
export function truncate(str, len = 60) {
  if (!str) return ''
  if (str.length <= len) return str
  return str.slice(0, len).trimEnd() + '…'
}

/**
 * Get initials from a full name.
 * @param {string} name
 * @returns {string}
 */
export function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('')
}

/**
 * Build a query string from a params object, omitting null/undefined/empty values.
 * @param {object} params
 * @returns {string}
 */
export function buildQueryString(params = {}) {
  const qs = Object.entries(params)
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&')
  return qs ? `?${qs}` : ''
}

/**
 * Debounce a function call.
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
