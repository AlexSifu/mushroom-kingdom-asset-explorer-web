import { defineStore } from 'pinia'

export interface User {
  id: number
  name: string
  email: string
}

const DEV = import.meta.dev
let _devBagFetchCount = 0
let _devLoginSubmitCount = 0

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null as string | null,
    user: null as User | null,
    bagCount: 0,
    /** Prevents duplicate /api/bag calls on init; reset on logout */
    _bagLoaded: false,
    _bagFetching: false,
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
  },

  actions: {
    setAuth(token: string, user: User) {
      this.token = token
      this.user = user
      this._bagLoaded = false
      if (import.meta.client) {
        localStorage.setItem('mk_token', token)
        localStorage.setItem('mk_user', JSON.stringify(user))
      }
    },

    setBagCount(count: number) {
      this.bagCount = count
    },

    loadFromStorage() {
      if (!import.meta.client) return
      const token = localStorage.getItem('mk_token')
      const userStr = localStorage.getItem('mk_user')
      if (token && userStr) {
        this.token = token
        try {
          this.user = JSON.parse(userStr)
        } catch (_) {
          this.user = null
        }
        this.fetchBagCount(false)
      }
    },

    /**
     * Fetch bag count. Guards: token must exist, no concurrent request, and (unless force) not already loaded.
     * @param force - if true, refetch even when bagLoaded (e.g. after add/remove item)
     */
    async fetchBagCount(force = false) {
      if (!this.token) return
      if (this._bagFetching) return
      if (!force && this._bagLoaded) return

      this._bagFetching = true
      if (DEV) _devBagFetchCount += 1
      if (DEV) console.log('[mk-auth] fetchBagCount call #', _devBagFetchCount)

      const config = useRuntimeConfig()
      try {
        const data = await $fetch<{ data: unknown[] }>(`${config.public.apiBase}/api/bag`, {
          headers: { Authorization: `Bearer ${this.token}` },
        })
        this.bagCount = data.data?.length ?? 0
        this._bagLoaded = true
      } catch (_) {
        this.bagCount = 0
      } finally {
        this._bagFetching = false
      }
    },

    logout() {
      this.token = null
      this.user = null
      this.bagCount = 0
      this._bagLoaded = false
      this._bagFetching = false
      if (import.meta.client) {
        localStorage.removeItem('mk_token')
        localStorage.removeItem('mk_user')
      }
      navigateTo('/login')
    },
  },
})

export function getDevAuthLogCounts() {
  return { loginSubmit: _devLoginSubmitCount, bagFetch: _devBagFetchCount }
}

export function incrementDevLoginSubmitCount() {
  if (import.meta.dev) _devLoginSubmitCount += 1
}
