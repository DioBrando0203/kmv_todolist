import { request } from '../../api/client'
import type { Session } from '../../api/sessionTypes'

export async function login(username: FormDataEntryValue | null, password: FormDataEntryValue | null) {
  await request('/auth/csrf')
  return request<Session>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) })
}
