/**
 * Robust audio playback: single HTMLAudioElement (shared state), play/pause, error handling.
 * Browsers require user gesture for first play; this runs in click handlers.
 * Uses useState so all SoundButton instances share one player.
 */
let _currentAudio: HTMLAudioElement | null = null

export function useSoundPlayer() {
  const { buildAssetUrl } = useAssetUrl()
  const currentUrl = useState<string>('mk-sound-url', () => '')
  const isPlaying = useState<boolean>('mk-sound-playing', () => false)
  const error = useState<string>('mk-sound-error', () => '')
  const progress = useState<number>('mk-sound-progress', () => 0)
  const duration = useState<number>('mk-sound-duration', () => 0)

  function getUrl(filePath: string | null | undefined): string {
    return buildAssetUrl(filePath)
  }

  function bindProgress(audio: HTMLAudioElement) {
    const updateProgress = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        duration.value = audio.duration
        progress.value = audio.currentTime / audio.duration
      }
    }
    audio.addEventListener('timeupdate', updateProgress)
    audio.addEventListener('loadedmetadata', updateProgress)
    audio.addEventListener('ended', () => {
      progress.value = 0
    })
  }

  function play(url: string, _assetName?: string) {
    if (!url) {
      error.value = 'URL no disponible'
      return
    }
    error.value = ''
    progress.value = 0
    duration.value = 0

    // Same source: toggle pause
    if (_currentAudio && currentUrl.value === url) {
      if (isPlaying.value) {
        _currentAudio.pause()
        isPlaying.value = false
      } else {
        _currentAudio.play().catch((e) => {
          error.value = 'No se pudo reproducir'
          isPlaying.value = false
        })
        isPlaying.value = true
      }
      return
    }

    // New source: stop previous, create new
    stop()
    const audio = new Audio(url)
    _currentAudio = audio
    currentUrl.value = url
    bindProgress(audio)

    audio.onended = () => {
      isPlaying.value = false
      progress.value = 0
    }
    audio.onerror = () => {
      error.value = 'Error al cargar el audio'
      isPlaying.value = false
    }

    audio.play().then(() => {
      isPlaying.value = true
    }).catch(() => {
      error.value = 'Reproducción no permitida (usa el botón para reproducir)'
      isPlaying.value = false
    })
  }

  function stop() {
    if (_currentAudio) {
      _currentAudio.pause()
      _currentAudio.currentTime = 0
      _currentAudio = null
    }
    currentUrl.value = ''
    isPlaying.value = false
    progress.value = 0
    duration.value = 0
  }

  onUnmounted(() => {
    stop()
  })

  return {
    play,
    stop,
    getUrl,
    isPlaying,
    error,
    currentUrl,
    progress,
    duration,
  }
}
