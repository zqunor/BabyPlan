import rawData from './demoData.json'
import { DEMO_BABY_ID } from './constants'

const patchBabyId = (list) => list.map(item => ({ ...item, baby_id: DEMO_BABY_ID }))

export const DEMO_BABY = {
  _id: DEMO_BABY_ID,
  name: '福娃(示例)',
  gender: 1,
  birthday: '2025-04-10',
  avatar: '/static/avatars/boy/rocket.png',
  isDemo: true,
  created_at: 0
}

export const DEMO_EXPENSES = patchBabyId(rawData.expenses || [])
export const DEMO_MILESTONES = patchBabyId(rawData.milestones || [])
export const DEMO_PIGGYBANK = patchBabyId(rawData.piggybank || [])
