export function useApi() {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()
  const baseURL = config.public.apiBase as string

  function getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    }
    if (authStore.token) {
      headers.Authorization = `Bearer ${authStore.token}`
    }
    return headers
  }

  async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = path.startsWith('http') ? path : `${baseURL}${path}`
    const res = await fetch(url, {
      ...options,
      headers: { ...getHeaders(), ...(options.headers as Record<string, string>) },
    })

    if (res.status === 401) {
      authStore.logout()
      throw new Error('No autorizado')
    }

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const msg = data.message || data.errors?.email?.[0] || 'Error en la solicitud'
      throw new Error(Array.isArray(msg) ? msg[0] : msg)
    }
    return data as T
  }

  return {
    get: <T>(path: string) => api<T>(path, { method: 'GET' }),
    post: <T>(path: string, body?: unknown) =>
      api<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
    delete: <T>(path: string) => api<T>(path, { method: 'DELETE' }),
  }
}
