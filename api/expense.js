import { callCloud } from './request'

export const expenseApi = {
  add: (data) => callCloud('expense-api', 'add', data),
  update: (data) => callCloud('expense-api', 'update', data),
  delete: (_id) => callCloud('expense-api', 'delete', { _id }),
  list: (baby_id) => callCloud('expense-api', 'list', { baby_id }),
  statsByCategory: (baby_id, startDate, endDate) =>
    callCloud('expense-api', 'statsByCategory', { baby_id, startDate, endDate }),
  monthlyTrend: (baby_id, year) =>
    callCloud('expense-api', 'monthlyTrend', { baby_id, year })
}
