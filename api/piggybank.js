import { callCloud } from './request'

export const piggybankApi = {
  add: (data) => callCloud('piggybank-api', 'add', data),
  update: (data) => callCloud('piggybank-api', 'update', data),
  delete: (_id) => callCloud('piggybank-api', 'delete', { _id }),
  list: (baby_id) => callCloud('piggybank-api', 'list', { baby_id })
}
