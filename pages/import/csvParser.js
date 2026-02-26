// 中文→英文 表头映射
const EXPENSE_HEADER_MAP = { '日期': 'date', '分类': 'category', '金额': 'amount', '备注': 'remark' }
const MILESTONE_HEADER_MAP = { '日期': 'date', '类型': 'type', '标题': 'title', '内容': 'content', '身高cm': 'height', '体重kg': 'weight' }
const PIGGYBANK_HEADER_MAP = { '日期': 'date', '类型': 'type', '金额': 'amount', '来源': 'source', '标题': 'title', '备注': 'remark' }

// 中文→英文 枚举映射
const EXPENSE_CATEGORY_MAP = { '餐饮': 'food', '日用': 'daily', '医疗': 'medical', '教育': 'education', '玩具': 'toy', '服饰': 'clothes', '其他': 'other' }
const MILESTONE_TYPE_MAP = { '疫苗': 'vaccine', '体检': 'checkup', '成长': 'growth', '瞬间': 'moment', '日常': 'daily' }
const PIGGYBANK_TYPE_MAP = { '收入': 'income', '支出': 'expense' }
const PIGGYBANK_SOURCE_MAP = { '出生礼': 'birth_gift', '满月礼': 'hundred_days', '周岁礼': 'first_birthday', '过年红包': 'new_year', '压岁钱': 'lucky_money', '礼金': 'gift', '零花钱': 'allowance', '其他': 'other' }

const HEADER_MAPS = { expense: EXPENSE_HEADER_MAP, milestone: MILESTONE_HEADER_MAP, piggybank: PIGGYBANK_HEADER_MAP }

/**
 * 解析 CSV 文本为对象数组
 */
export function parseCSV(text, module) {
  const headerMap = HEADER_MAPS[module]
  if (!headerMap) return []
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim())
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim())
  const mappedHeaders = headers.map(h => headerMap[h] || h)
  return lines.slice(1).map((line, idx) => {
    const values = parseCsvLine(line)
    const row = { _rowIndex: idx + 2 }
    mappedHeaders.forEach((key, i) => { row[key] = (values[i] || '').trim() })
    return row
  })
}

/** 处理带引号的 CSV 行 */
function parseCsvLine(line) {
  const result = []
  let current = '', inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') { current += '"'; i++ }
      else if (ch === '"') { inQuotes = false }
      else { current += ch }
    } else {
      if (ch === '"') { inQuotes = true }
      else if (ch === ',') { result.push(current); current = '' }
      else { current += ch }
    }
  }
  result.push(current)
  return result
}

function isValidDate(str) {
  return /^\d{4}-\d{2}-\d{2}$/.test(str) && !isNaN(new Date(str).getTime())
}

function isPositiveNumber(str) {
  const n = Number(str)
  return !isNaN(n) && n > 0
}

const allowedKeys = (map) => Object.keys(map).join('、')

export function validateExpenseRows(rows) {
  const valid = [], errors = []
  rows.forEach(row => {
    const errs = []
    if (!row.date || !isValidDate(row.date)) errs.push('日期格式错误(需YYYY-MM-DD)')
    if (!row.category || !EXPENSE_CATEGORY_MAP[row.category]) errs.push(`分类不存在(可选:${allowedKeys(EXPENSE_CATEGORY_MAP)})`)
    if (!row.amount || !isPositiveNumber(row.amount)) errs.push('金额格式错误(需正数)')
    if (errs.length) { errors.push({ ...row, _errors: errs }) }
    else { valid.push({ date: row.date, category: EXPENSE_CATEGORY_MAP[row.category], amount: Number(row.amount), remark: row.remark || '' }) }
  })
  return { valid, errors }
}

export function validateMilestoneRows(rows) {
  const valid = [], errors = []
  rows.forEach(row => {
    const errs = []
    if (!row.date || !isValidDate(row.date)) errs.push('日期格式错误(需YYYY-MM-DD)')
    if (!row.type || !MILESTONE_TYPE_MAP[row.type]) errs.push(`类型不存在(可选:${allowedKeys(MILESTONE_TYPE_MAP)})`)
    if (!row.title) errs.push('标题不能为空')
    if (row.height && !isPositiveNumber(row.height)) errs.push('身高需为正数')
    if (row.weight && !isPositiveNumber(row.weight)) errs.push('体重需为正数')
    if (errs.length) { errors.push({ ...row, _errors: errs }) }
    else {
      const item = { date: row.date, type: MILESTONE_TYPE_MAP[row.type], title: row.title, content: row.content || '' }
      if (row.height) item.height = Number(row.height)
      if (row.weight) item.weight = Number(row.weight)
      valid.push(item)
    }
  })
  return { valid, errors }
}

export function validatePiggybankRows(rows) {
  const valid = [], errors = []
  rows.forEach(row => {
    const errs = []
    if (!row.date || !isValidDate(row.date)) errs.push('日期格式错误(需YYYY-MM-DD)')
    if (!row.type || !PIGGYBANK_TYPE_MAP[row.type]) errs.push(`类型不存在(可选:${allowedKeys(PIGGYBANK_TYPE_MAP)})`)
    if (!row.amount || !isPositiveNumber(row.amount)) errs.push('金额格式错误(需正数)')
    if (row.source && !PIGGYBANK_SOURCE_MAP[row.source]) errs.push(`来源不存在(可选:${allowedKeys(PIGGYBANK_SOURCE_MAP)})`)
    if (errs.length) { errors.push({ ...row, _errors: errs }) }
    else {
      valid.push({
        date: row.date, type: PIGGYBANK_TYPE_MAP[row.type], amount: Number(row.amount),
        source: row.source ? PIGGYBANK_SOURCE_MAP[row.source] : 'other',
        title: row.title || '', remark: row.remark || ''
      })
    }
  })
  return { valid, errors }
}

const TEMPLATES = {
  expense: '日期,分类,金额,备注\n2024-01-15,餐饮,50.00,奶粉\n2024-01-16,医疗,200.00,体检费',
  milestone: '日期,类型,标题,内容,身高cm,体重kg\n2024-01-15,疫苗,乙肝疫苗第二针,社区医院接种,,\n2024-02-01,成长,会翻身了,第一次自己翻身,62,7.5',
  piggybank: '日期,类型,金额,来源,标题,备注\n2024-01-15,收入,1000,压岁钱,爷爷给的,\n2024-02-01,支出,200,其他,买玩具,'
}

export function generateTemplate(module) {
  return TEMPLATES[module] || ''
}

export function downloadCSV(text, filename) {
  const BOM = '\uFEFF'
  const blob = new Blob([BOM + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const MODULE_INFO = {
  expense: {
    name: '支出记录', icon: '', svgIcon: '/static/icons/money.svg',
    columns: ['日期', '分类', '金额', '备注'],
    required: ['日期', '分类', '金额'],
    enums: { '分类': Object.keys(EXPENSE_CATEGORY_MAP) }
  },
  milestone: {
    name: '成长记录', icon: '', svgIcon: '/static/icons/note.svg',
    columns: ['日期', '类型', '标题', '内容', '身高cm', '体重kg'],
    required: ['日期', '类型', '标题'],
    enums: { '类型': Object.keys(MILESTONE_TYPE_MAP) }
  },
  piggybank: {
    name: '小金库', icon: '', svgIcon: '/static/icons/piggy-in.svg',
    columns: ['日期', '类型', '金额', '来源', '标题', '备注'],
    required: ['日期', '类型', '金额'],
    enums: { '类型': Object.keys(PIGGYBANK_TYPE_MAP), '来源': Object.keys(PIGGYBANK_SOURCE_MAP) }
  }
}
