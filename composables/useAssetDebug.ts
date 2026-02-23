/**
 * Dev-only: track last image/audio errors and expose apiBase + sample URL for debugging.
 */
export function useAssetDebug() {
  const config = useRuntimeConfig()
  const apiBase = (config.public.apiBase as string) || 'http://127.0.0.1:8000'

  const lastImageError = ref<{ url: string; message?: string } | null>(null)
  const lastAudioError = ref<{ url: string; message?: string } | null>(null)

  function setLastImageError(url: string, message?: string) {
    lastImageError.value = { url, message }
  }

  function setLastAudioError(url: string, message?: string) {
    lastAudioError.value = { url, message }
  }

  function clearErrors() {
    lastImageError.value = null
    lastAudioError.value = null
  }

  const exampleSpriteUrl = `${apiBase.replace(/\/+$/, '')}/assets/sprites/s1.png`
  const exampleSoundUrl = `${apiBase.replace(/\/+$/, '')}/assets/sounds/a1.wav`

  return {
    apiBase,
    exampleSpriteUrl,
    exampleSoundUrl,
    lastImageError,
    lastAudioError,
    setLastImageError,
    setLastAudioError,
    clearErrors,
  }
}
