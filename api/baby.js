import { callCloud } from './request'

export const babyApi = {
  add: (data) => callCloud('baby-api', 'add', data),
  update: (data) => callCloud('baby-api', 'update', data),
  delete: (_id) => callCloud('baby-api', 'delete', { _id }),
  list: () => callCloud('baby-api', 'list')
}
