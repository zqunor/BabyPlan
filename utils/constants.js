export const DEMO_BABY_ID = '__demo__'

export const isDemoBaby = (id) => id === DEMO_BABY_ID

export const EXPENSE_CATEGORIES = [
  { id: 'food', name: '奶粉', icon: '🍼', svgIcon: '/static/icons/formula.svg', color: '#FF6B9D' },
  { id: 'daily', name: '日用', icon: '🧷', svgIcon: '/static/icons/daily.svg', color: '#52C41A' },
  { id: 'diaper', name: '尿不湿', icon: '🧷', svgIcon: '/static/icons/diaper.svg', color: '#A78BFA' },
  { id: 'medical', name: '医疗', icon: '💊', svgIcon: '/static/icons/medical.svg', color: '#1890FF' },
  { id: 'education', name: '教育', icon: '📚', svgIcon: '/static/icons/education.svg', color: '#722ED1' },
  { id: 'toy', name: '玩具', icon: '🧸', svgIcon: '/static/icons/toy.svg', color: '#FA8C16' },
  { id: 'clothes', name: '衣物', icon: '👕', svgIcon: '/static/icons/clothes.svg', color: '#13C2C2' },
  { id: 'other', name: '其他', icon: '📦', svgIcon: '/static/icons/package.svg', color: '#8C8C8C' }
]

export const MILESTONE_TYPES = [
  { id: 'vaccine', name: '疫苗接种', icon: '💉', svgIcon: '/static/icons/vaccine.svg' },
  { id: 'checkup', name: '体检', icon: '🏥', svgIcon: '/static/icons/checkup.svg' },
  { id: 'growth', name: '身高体重', icon: '📏', svgIcon: '/static/icons/ruler.svg' },
  { id: 'moment', name: '重要时刻', icon: '⭐', svgIcon: '/static/icons/star.svg' },
  { id: 'daily', name: '日常记录', icon: '📝', svgIcon: '/static/icons/note.svg' }
]

export const PIGGYBANK_SOURCES = [
  { id: 'birth_gift', name: '生娃人情', icon: '👶', svgIcon: '/static/icons/baby.svg' },
  { id: 'hundred_days', name: '百天人情', icon: '🎂', svgIcon: '/static/icons/cake.svg' },
  { id: 'first_birthday', name: '周岁人情', icon: '🎉', svgIcon: '/static/icons/party.svg' },
  { id: 'new_year', name: '过年红包', icon: '🧨', svgIcon: '/static/icons/firecracker.svg' },
  { id: 'lucky_money', name: '压岁钱', icon: '🧧', svgIcon: '/static/icons/red-envelope.svg' },
  { id: 'gift', name: '礼金', icon: '🎁', svgIcon: '/static/icons/gift.svg' },
  { id: 'allowance', name: '零花钱', icon: '💰', svgIcon: '/static/icons/money.svg' },
  { id: 'other', name: '其他', icon: '📦', svgIcon: '/static/icons/package.svg' }
]

export const PIGGYBANK_EVENTS = [
  { id: 'birth', name: '生娃', defaultSource: 'birth_gift', icon: '👶', svgIcon: '/static/icons/baby.svg' },
  { id: 'hundred_days', name: '百天', defaultSource: 'hundred_days', icon: '🎂', svgIcon: '/static/icons/cake.svg' },
  { id: 'first_birthday', name: '周岁', defaultSource: 'first_birthday', icon: '🎉', svgIcon: '/static/icons/party.svg' },
  { id: 'new_year', name: '过年', defaultSource: 'new_year', icon: '🧨', svgIcon: '/static/icons/firecracker.svg' },
  { id: 'other', name: '其他', defaultSource: 'other', icon: '📦', svgIcon: '/static/icons/package.svg' }
]

export const formatDate = (date) => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const formatDateTime = (date) => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

export const formatAmount = (amount) => {
  return amount.toFixed(2)
}

export const calculateAge = (birthday) => {
  if (!birthday) return ''
  const birth = new Date(birthday)
  const now = new Date()
  const months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth()

  if (months < 12) {
    return `${months}个月`
  } else {
    const years = Math.floor(months / 12)
    const remainMonths = months % 12
    return remainMonths > 0 ? `${years}岁${remainMonths}个月` : `${years}岁`
  }
}

export const calculateAgeAtDate = (birthday, targetDate) => {
  if (!birthday || !targetDate) return ''
  const birth = new Date(birthday)
  const target = new Date(targetDate)
  const diffMs = target - birth
  if (diffMs < 0) return ''
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays < 100) return `第${diffDays}天`
  const months = (target.getFullYear() - birth.getFullYear()) * 12 + target.getMonth() - birth.getMonth()
  const dayInMonth = target.getDate() - birth.getDate()
  const adjustedMonths = dayInMonth < 0 ? months - 1 : months
  if (adjustedMonths < 24) {
    const remainDays = dayInMonth < 0
      ? new Date(target.getFullYear(), target.getMonth(), 0).getDate() + dayInMonth
      : dayInMonth
    return remainDays > 0 ? `${adjustedMonths}月龄${remainDays}天` : `${adjustedMonths}月龄`
  }
  const years = Math.floor(adjustedMonths / 12)
  const remainMonths = adjustedMonths % 12
  return remainMonths > 0 ? `${years}岁${remainMonths}个月` : `${years}岁`
}

export const getDateRange = (period, offset = 0) => {
  const now = new Date()
  let start, end
  if (period === 'day') {
    const d = new Date(now)
    d.setDate(d.getDate() + offset)
    const ds = formatDate(d)
    return { start: ds, end: ds, label: ds }
  } else if (period === 'week') {
    const d = new Date(now)
    const day = d.getDay() || 7
    d.setDate(d.getDate() - day + 1 + offset * 7)
    start = new Date(d)
    end = new Date(d)
    end.setDate(end.getDate() + 6)
    return { start: formatDate(start), end: formatDate(end), label: `${formatDate(start)} ~ ${formatDate(end)}` }
  } else if (period === 'month') {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    start = d
    end = new Date(d.getFullYear(), d.getMonth() + 1, 0)
    const y = d.getFullYear()
    const m = d.getMonth() + 1
    return { start: formatDate(start), end: formatDate(end), label: `${y}年${m}月` }
  } else if (period === 'year') {
    const y = now.getFullYear() + offset
    return { start: `${y}-01-01`, end: `${y}-12-31`, label: `${y}年` }
  }
  return { start: formatDate(now), end: formatDate(now), label: formatDate(now) }
}
