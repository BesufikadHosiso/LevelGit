export function passwordChangeAllowedAt(data) {
  if (typeof data === 'string' || typeof data === 'number') return data
  if (Array.isArray(data)) return passwordChangeAllowedAt(data[0])
  if (data && typeof data === 'object') {
    return data.allowed_at || data.password_change_allowed_at || data.value || null
  }
  return null
}

export function passwordChangeBlockedUntil(data, now = Date.now()) {
  const value = passwordChangeAllowedAt(data)
  if (value == null || value === '') return null
  const timestamp = new Date(value).getTime()
  return Number.isFinite(timestamp) && timestamp > now ? new Date(timestamp) : null
}
