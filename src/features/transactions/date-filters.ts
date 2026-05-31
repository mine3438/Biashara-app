export type TransactionDateFilter = 'all' | 'today' | 'week' | 'month'

function toDateInputValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayInputValue() {
  return toDateInputValue(new Date())
}

export function getDateFilterRange(filter: TransactionDateFilter, now = new Date()) {
  if (filter === 'all') {
    return null
  }

  const start = new Date(now)
  const end = new Date(now)

  if (filter === 'today') {
    return { end: toDateInputValue(end), start: toDateInputValue(start) }
  }

  if (filter === 'week') {
    const day = start.getDay()
    const mondayOffset = day === 0 ? -6 : 1 - day
    start.setDate(start.getDate() + mondayOffset)
    return { end: toDateInputValue(end), start: toDateInputValue(start) }
  }

  start.setDate(1)
  return { end: toDateInputValue(end), start: toDateInputValue(start) }
}
