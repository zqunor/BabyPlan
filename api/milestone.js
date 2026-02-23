import { callCloud } from './request'

export const milestoneApi = {
  add: (data) => callCloud('milestone-api', 'add', data),
  update: (data) => callCloud('milestone-api', 'update', data),
  delete: (_id) => callCloud('milestone-api', 'delete', { _id }),
  list: (baby_id) => callCloud('milestone-api', 'list', { baby_id })
}
