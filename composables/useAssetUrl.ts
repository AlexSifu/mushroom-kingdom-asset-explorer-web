/**
 * Build absolute URL for backend-served assets (sprites, sounds).
 * Backend serves statics from public/ at http://apiBase/assets/...
 * Path from API is e.g. "/assets/sprites/s1.png" or "/assets/sounds/a1.wav"
 */
export function useAssetUrl() {
  const config = useRuntimeConfig()
  const base = (config.public.apiBase as string) || 'http://127.0.0.1:8000'

  function buildAssetUrl(path: string | null | undefined): string {
    if (!path || typeof path !== 'string') return ''
    const trimmed = path.trim()
    if (!trimmed) return ''
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
    const baseClean = base.replace(/\/+$/, '')
    const pathClean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
    return `${baseClean}${pathClean}`
  }

  return { buildAssetUrl }
}
