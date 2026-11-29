export function formatPrice(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return ''
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function apiError(error, fallback = 'Đã có lỗi xảy ra. Vui lòng thử lại.') {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string' && detail.trim()) return detail
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => item?.msg || item?.message)
      .filter(Boolean)
    if (messages.length) return messages.join(' ')
  }
  if (!error?.response) return 'Không kết nối được máy chủ. Hãy kiểm tra API đang chạy.'
  return fallback
}
