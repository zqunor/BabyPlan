const patterns = [
  // 支付宝
  { regex: /支付宝.*?付款.*?(\d+\.?\d*)元/, type: 'alipay' },
  { regex: /支付宝.*?消费.*?(\d+\.?\d*)元/, type: 'alipay' },
  { regex: /支付宝.*?转账.*?(\d+\.?\d*)元/, type: 'alipay' },
  { regex: /您已成功付款(\d+\.?\d*)元/, type: 'alipay' },
  // 微信
  { regex: /微信支付.*?(\d+\.?\d*)元/, type: 'wechat' },
  { regex: /微信.*?付款.*?(\d+\.?\d*)元/, type: 'wechat' },
  { regex: /微信.*?消费.*?(\d+\.?\d*)元/, type: 'wechat' },
  // 银行
  { regex: /消费.*?人民币(\d+\.?\d*)/, type: 'bank' },
  { regex: /支出.*?(\d+\.?\d*)元/, type: 'bank' },
  { regex: /扣款.*?(\d+\.?\d*)元/, type: 'bank' },
  // 通用
  { regex: /(\d+\.?\d*)元/, type: 'generic' }
]

const merchantPatterns = [
  /(?:在|向|至)(.{2,20}?)(?:消费|付款|支付|购买)/,
  /(?:商户|商家|收款方)[：:]?\s*(.{2,20})/,
  /(?:摘要|备注)[：:]?\s*(.{2,20})/
]

const datePatterns = [
  /(\d{4})[年\-\/](\d{1,2})[月\-\/](\d{1,2})[日号]?/,
  /(\d{1,2})[月\-\/](\d{1,2})[日号]?/
]

export const parseNotification = (text) => {
  if (!text || !text.trim()) return null
  const result = { amount: 0, merchant: '', date: '', source: '' }

  // 解析金额
  for (const p of patterns) {
    const match = text.match(p.regex)
    if (match) {
      result.amount = parseFloat(match[1])
      result.source = p.type
      break
    }
  }
  if (!result.amount) return null

  // 解析商户
  for (const p of merchantPatterns) {
    const match = text.match(p)
    if (match) {
      result.merchant = match[1].trim()
      break
    }
  }

  // 解析日期
  for (const p of datePatterns) {
    const match = text.match(p)
    if (match) {
      if (match.length === 4) {
        const y = match[1], m = match[2].padStart(2, '0'), d = match[3].padStart(2, '0')
        result.date = `${y}-${m}-${d}`
      } else if (match.length === 3) {
        const y = new Date().getFullYear()
        const m = match[1].padStart(2, '0'), d = match[2].padStart(2, '0')
        result.date = `${y}-${m}-${d}`
      }
      break
    }
  }

  if (!result.date) {
    result.date = new Date().toISOString().split('T')[0]
  }

  return result
}
