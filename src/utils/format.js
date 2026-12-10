export function pad2(value) {
  return String(value).padStart(2, '0')
}

export function formatDate(value) {
  const matched = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '')
  if (!matched) return value ?? ''
  return `${matched[1]}年${Number(matched[2])}月${Number(matched[3])}日`
}

export function formatPeriod(value) {
  return String(value ?? '')
    .split('~')
    .map((part) => formatDate(part.trim()))
    .join(' — ')
}
