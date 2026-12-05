import { request } from '../../api/client'
import { useQuery } from '../../api/useQuery'

interface LocalUser {
  id: number
  username: string
  first_name: string
  last_name: string
  is_active: boolean
  protected: boolean
  has_password: boolean
  roles: string[]
}

export function useUsers(onExpired: () => void) {
  return useQuery<LocalUser[]>('/users', onExpired)
}

export function saveAccount(id: number | undefined, payload: object) {
  return request(id ? '/users/' + id : '/users', {
    method: id ? 'PATCH' : 'POST',
    body: JSON.stringify(payload),
  })
}
