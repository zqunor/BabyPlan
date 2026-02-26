/**
 * 疫苗数据库 — 数据源自美柚接种时间表
 * https://link.meiyou.com/yi-miao/timeline?public_type=fzlj
 *
 * 包含：VACCINE_LIST（疫苗基础信息）和 VACCINE_SCHEDULE（接种时间表）
 */

// ============ 疫苗基础信息 ============
export const VACCINE_LIST = [
  // --- 免费（国家免疫规划） ---
  { name: '卡介苗', total_doses: 1, type: 'free', short: '卡介苗' },
  { name: '乙肝疫苗', total_doses: 3, type: 'free', short: '乙肝' },
  { name: '脊灰灭活疫苗', total_doses: 4, type: 'free', short: '脊灰灭活' },
  { name: '脊灰减毒活疫苗', total_doses: 2, type: 'free', short: '脊灰减毒' },
  { name: '百白破疫苗', total_doses: 5, type: 'free', short: '百白破' },
  { name: '白破疫苗', total_doses: 1, type: 'free', short: '白破' },
  { name: '麻腮风疫苗', total_doses: 2, type: 'free', short: '麻腮风' },
  { name: '乙脑减毒活疫苗', total_doses: 2, type: 'free', short: '乙脑减毒' },
  { name: 'A群流脑多糖疫苗', total_doses: 2, type: 'free', short: '流脑A群' },
  { name: 'A群C群流脑多糖疫苗', total_doses: 2, type: 'free', short: '流脑AC' },
  { name: '甲肝减毒活疫苗', total_doses: 1, type: 'free', short: '甲肝减毒' },
  // --- 自费（非免疫规划） ---
  { name: '五联疫苗', total_doses: 4, type: 'paid', short: '五联', price: '600-700元/针', desc: '替代百白破+脊灰+Hib，少打8针' },
  { name: '四联疫苗', total_doses: 4, type: 'paid', short: '四联', price: '约300元/针', desc: '替代百白破+Hib' },
  { name: '13价肺炎球菌疫苗(进口)', total_doses: 4, type: 'paid', short: '13价肺炎(进口)', price: '700-800元/针', desc: '进口辉瑞沛儿' },
  { name: '13价肺炎疫苗', total_doses: 4, type: 'paid', short: '13价肺炎', price: '约600元/针', desc: '国产，预防肺炎球菌' },
  { name: '23价肺炎疫苗', total_doses: 1, type: 'paid', short: '23价肺炎', price: '约200元/针', desc: '2岁以上接种' },
  { name: '5价轮状病毒疫苗', total_doses: 3, type: 'paid', short: '5价轮状', price: '约280元/剂', desc: '口服，预防秋季腹泻' },
  { name: '单价轮状病毒疫苗', total_doses: 1, type: 'paid', short: '单价轮状', price: '约170元/剂', desc: '国产口服' },
  { name: 'Hib疫苗', total_doses: 4, type: 'paid', short: 'Hib', price: '约90元/针', desc: 'b型流感嗜血杆菌' },
  { name: 'EV71手足口病疫苗', total_doses: 2, type: 'paid', short: '手足口', price: '180-250元/针', desc: '预防重症手足口' },
  { name: '水痘疫苗', total_doses: 2, type: 'paid', short: '水痘', price: '150-200元/针', desc: '部分地区已免费' },
  { name: '流感疫苗', total_doses: 2, type: 'paid', short: '流感', price: '60-150元/针', desc: '建议每年流感季前接种' },
  { name: '乙脑灭活疫苗', total_doses: 4, type: 'paid', short: '乙脑灭活', price: '约80元/针', desc: '替代乙脑减毒' },
  { name: '甲肝灭活疫苗', total_doses: 2, type: 'paid', short: '甲肝灭活', price: '约120元/针', desc: '替代甲肝减毒' },
  { name: 'ACYW135群流脑多糖疫苗', total_doses: 2, type: 'paid', short: 'ACYW135多糖', price: '约150元/针' },
  { name: '四价流脑结合疫苗(ACYW135)', total_doses: 4, type: 'paid', short: 'ACYW135结合', price: '约300元/针', desc: '替代A群/AC群流脑' },
  { name: 'AC流脑结合疫苗', total_doses: 3, type: 'paid', short: 'AC流脑结合', price: '约60元/针' },
  { name: '二价HPV疫苗', total_doses: 2, type: 'paid', short: 'HPV', price: '约350元/针', desc: '预防宫颈癌' },
]

// ============ 接种时间表（来自美柚） ============
export const VACCINE_SCHEDULE = [
  {
    age: 0,
    ageLabel: '出生',
    note: '产院接种',
    items: [
      { name: '卡介苗', dose: 1 },
      { name: '乙肝疫苗', dose: 1 },
    ]
  },
  {
    age: 1,
    ageLabel: '1月龄',
    items: [
      { name: '乙肝疫苗', dose: 2 },
    ]
  },
  {
    age: 1.5,
    ageLabel: '1.5月龄',
    items: [
      { name: '13价肺炎球菌疫苗(进口)', dose: 1, paid: true },
      { name: '5价轮状病毒疫苗', dose: 1, paid: true },
    ]
  },
  {
    age: 2,
    ageLabel: '2月龄',
    items: [
      { name: '脊灰灭活疫苗', dose: 1 },
      { name: '百白破疫苗', dose: 1 },
      { name: 'Hib疫苗', dose: 1, paid: true },
      { name: '五联疫苗', dose: 1, paid: true, note: '可替代脊灰+百白破+Hib' },
      { name: '单价轮状病毒疫苗', dose: 1, paid: true },
      { name: '13价肺炎疫苗', dose: 1, paid: true },
    ]
  },
  {
    age: 2.5,
    ageLabel: '2.5月龄',
    items: [
      { name: '13价肺炎球菌疫苗(进口)', dose: 2, paid: true },
      { name: '5价轮状病毒疫苗', dose: 2, paid: true },
    ]
  },
  {
    age: 3,
    ageLabel: '3月龄',
    items: [
      { name: '五联疫苗', dose: 2, paid: true },
      { name: 'Hib疫苗', dose: 2, paid: true },
      { name: '四联疫苗', dose: 1, paid: true },
      { name: '四价流脑结合疫苗(ACYW135)', dose: 1, paid: true },
      { name: 'AC流脑结合疫苗', dose: 1, paid: true },
    ]
  },
  {
    age: 3.5,
    ageLabel: '3.5月龄',
    items: [
      { name: '13价肺炎球菌疫苗(进口)', dose: 3, paid: true },
      { name: '5价轮状病毒疫苗', dose: 3, paid: true },
    ]
  },
  {
    age: 4,
    ageLabel: '4月龄',
    items: [
      { name: '百白破疫苗', dose: 2 },
      { name: '脊灰减毒活疫苗', dose: 1 },
      { name: '脊灰灭活疫苗', dose: 3 },
      { name: '13价肺炎疫苗', dose: 2, paid: true },
      { name: '五联疫苗', dose: 3, paid: true },
      { name: 'Hib疫苗', dose: 3, paid: true },
      { name: '四联疫苗', dose: 2, paid: true },
      { name: '四价流脑结合疫苗(ACYW135)', dose: 2, paid: true },
      { name: 'AC流脑结合疫苗', dose: 2, paid: true },
    ]
  },
  {
    age: 5,
    ageLabel: '5月龄',
    items: [
      { name: '四联疫苗', dose: 3, paid: true },
      { name: '四价流脑结合疫苗(ACYW135)', dose: 3, paid: true },
      { name: 'AC流脑结合疫苗', dose: 3, paid: true },
    ]
  },
  {
    age: 6,
    ageLabel: '6月龄',
    items: [
      { name: '百白破疫苗', dose: 3 },
      { name: 'A群流脑多糖疫苗', dose: 1 },
      { name: '乙肝疫苗', dose: 3 },
      { name: '13价肺炎疫苗', dose: 3, paid: true },
      { name: '流感疫苗', dose: 1, paid: true },
      { name: 'EV71手足口病疫苗', dose: 1, paid: true },
    ]
  },
  {
    age: 7,
    ageLabel: '7月龄',
    items: [
      { name: 'EV71手足口病疫苗', dose: 2, paid: true },
      { name: '流感疫苗', dose: 2, paid: true },
    ]
  },
  {
    age: 8,
    ageLabel: '8月龄',
    items: [
      { name: '麻腮风疫苗', dose: 1 },
      { name: '乙脑减毒活疫苗', dose: 1 },
      { name: '乙脑灭活疫苗', dose: 1, paid: true },
    ]
  },
  {
    age: 9,
    ageLabel: '9月龄',
    items: [
      { name: 'A群流脑多糖疫苗', dose: 2 },
    ]
  },
  {
    age: 12,
    ageLabel: '12月龄',
    items: [
      { name: '13价肺炎球菌疫苗(进口)', dose: 4, paid: true, note: '加强针' },
      { name: '13价肺炎疫苗', dose: 4, paid: true, note: '加强针' },
      { name: '水痘疫苗', dose: 1, paid: true },
      { name: '四价流脑结合疫苗(ACYW135)', dose: 4, paid: true },
    ]
  },
  {
    age: 18,
    ageLabel: '18月龄',
    note: '加强针',
    items: [
      { name: '百白破疫苗', dose: 4 },
      { name: '甲肝减毒活疫苗', dose: 1 },
      { name: '麻腮风疫苗', dose: 2 },
      { name: '脊灰灭活疫苗', dose: 4 },
      { name: 'Hib疫苗', dose: 4, paid: true },
      { name: '五联疫苗', dose: 4, paid: true, note: '加强针' },
      { name: '四联疫苗', dose: 4, paid: true },
      { name: '甲肝灭活疫苗', dose: 1, paid: true },
    ]
  },
  {
    age: 24,
    ageLabel: '2周岁',
    items: [
      { name: '乙脑减毒活疫苗', dose: 2 },
      { name: 'A群C群流脑多糖疫苗', dose: 1 },
      { name: '23价肺炎疫苗', dose: 1, paid: true },
      { name: '乙脑灭活疫苗', dose: 3, paid: true },
      { name: '甲肝灭活疫苗', dose: 2, paid: true },
    ]
  },
  {
    age: 36,
    ageLabel: '3周岁',
    items: [
      { name: '脊灰减毒活疫苗', dose: 2 },
      { name: 'ACYW135群流脑多糖疫苗', dose: 1, paid: true },
    ]
  },
  {
    age: 48,
    ageLabel: '4周岁',
    items: [
      { name: '百白破疫苗', dose: 5 },
      { name: 'A群C群流脑多糖疫苗', dose: 2 },
      { name: '水痘疫苗', dose: 2, paid: true },
    ]
  },
  {
    age: 72,
    ageLabel: '6周岁',
    items: [
      { name: '白破疫苗', dose: 1 },
      { name: '乙脑灭活疫苗', dose: 4, paid: true },
      { name: 'ACYW135群流脑多糖疫苗', dose: 2, paid: true },
    ]
  },
  {
    age: 108,
    ageLabel: '9周岁',
    items: [
      { name: '二价HPV疫苗', dose: 1, paid: true },
    ]
  },
  {
    age: 114,
    ageLabel: '9岁半',
    items: [
      { name: '二价HPV疫苗', dose: 2, paid: true },
    ]
  },
]
