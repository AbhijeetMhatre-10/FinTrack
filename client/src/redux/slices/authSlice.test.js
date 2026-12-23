import { beforeEach, describe, expect, it } from 'vitest'

const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key)
}

const { default: authReducer, refreshUser } = await import('./authSlice.js')

describe('auth refresh races', () => {
  beforeEach(() => {
    storage.clear()
  })

  it('keeps a successful login when an older refresh is rejected', () => {
    let state = authReducer(undefined, { type: '@@init' })
    state = authReducer(state, {
      type: 'auth/login/fulfilled',
      payload: { token: 'new-token', user: { id: 'user-1' } }
    })
    expect(state).toMatchObject({ token: 'new-token', isAuthenticated: true })

    state = authReducer(state, refreshUser.rejected(
      new Error('Unauthorized'),
      'old-refresh-request',
      'old-token'
    ))

    expect(state.token).toBe('new-token')
    expect(state.isAuthenticated).toBe(true)
    expect(storage.get('token')).toBe('new-token')
  })

  it('ignores a stale refresh success after another login', () => {
    let state = authReducer(undefined, { type: '@@init' })
    state = authReducer(state, {
      type: 'auth/login/fulfilled',
      payload: { token: 'new-token', user: { id: 'user-1' } }
    })
    expect(state).toMatchObject({ token: 'new-token', isAuthenticated: true })

    state = authReducer(state, refreshUser.fulfilled(
      { id: 'old-user' },
      'old-refresh-request',
      'old-token'
    ))

    expect(state.user.id).toBe('user-1')
    expect(state.token).toBe('new-token')
    expect(state.isAuthenticated).toBe(true)
  })
})
