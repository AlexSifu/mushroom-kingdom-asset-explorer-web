<template>
  <div class="sound-card">
    <div class="sound-thumb" aria-hidden="true">
      <!-- 8-bit speaker inline SVG (no external resources) -->
      <svg
        class="thumb-svg"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="4" y="8" width="8" height="16" fill="var(--brick-dark)" stroke="var(--black)" stroke-width="1" />
        <rect x="6" y="10" width="4" height="12" fill="var(--brick)" />
        <rect x="14" y="10" width="4" height="12" fill="var(--brick-dark)" stroke="var(--black)" stroke-width="1" />
        <rect x="16" y="12" width="2" height="8" fill="var(--white)" />
        <rect x="20" y="6" width="8" height="20" rx="2" fill="var(--brick-dark)" stroke="var(--black)" stroke-width="1" />
        <rect x="22" y="10" width="4" height="12" fill="var(--grass)" />
        <circle cx="24" cy="16" r="2" fill="var(--black)" />
      </svg>
    </div>
    <div class="sound-controls">
      <button
        type="button"
        class="sound-btn brick-box"
        :class="{ playing: isPlaying }"
        :aria-label="isPlaying ? 'Pausar' : 'Reproducir sonido'"
        :disabled="!url || loading"
        @click="onClick"
      >
        <span v-if="loading" class="btn-label">...</span>
        <span v-else class="btn-icon">{{ isPlaying ? '⏸' : '▶' }}</span>
      </button>
      <div class="sound-status">
        <span v-if="isPlaying" class="status-playing">Playing…</span>
        <span v-else-if="showPlaceholderLabel" class="sound-placeholder-label">Placeholder audio</span>
        <span v-else-if="durationMs" class="sound-duration">{{ durationMs }} ms</span>
      </div>
      <div v-if="showProgressBar" class="progress-wrap" role="presentation" aria-hidden="true">
        <div class="progress-track">
          <div class="progress-fill" :style="{ width: progressPct }" />
        </div>
      </div>
    </div>
    <p v-if="showError" class="sound-error" role="alert">{{ soundPlayer.error.value }}</p>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  filePath: string | null | undefined
  assetName?: string
  durationMs?: number
  /** When true, show "Placeholder audio" (silent/demo file) */
  showPlaceholderLabel?: boolean
}>(), { showPlaceholderLabel: true })

const soundPlayer = useSoundPlayer()
const url = computed(() => soundPlayer.getUrl(props.filePath))
const loading = ref(false)
const isPlaying = computed(() =>
  !!soundPlayer.isPlaying.value && soundPlayer.currentUrl.value === url.value
)
const showError = computed(() =>
  !!soundPlayer.error.value && soundPlayer.currentUrl.value === url.value
)
const showProgressBar = computed(() =>
  isPlaying.value && soundPlayer.duration.value > 0
)
const progressPct = computed(() => {
  if (soundPlayer.currentUrl.value !== url.value) return '0%'
  const p = soundPlayer.progress.value
  return `${Math.min(100, Math.round(p * 100))}%`
})

watch(showError, (v) => {
  if (v && import.meta.dev && url.value) {
    try {
      useAssetDebug().setLastAudioError(url.value, soundPlayer.error.value)
    } catch (_) {}
  }
})

function onClick() {
  if (!url.value) return
  loading.value = true
  soundPlayer.play(url.value, props.assetName)
  nextTick(() => {
    setTimeout(() => { loading.value = false }, 300)
  })
}
</script>

<style scoped>
.sound-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  width: 100%;
  min-height: 100%;
}
.sound-thumb {
  width: 100%;
  aspect-ratio: 1;
  background: var(--brick-dark);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--black);
  image-rendering: pixelated;
}
.thumb-svg {
  width: 64px;
  height: 64px;
  image-rendering: pixelated;
}
.sound-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  width: 100%;
}
.sound-btn {
  font-size: 1rem;
  width: 44px;
  height: 44px;
  border: 3px solid var(--brick-dark);
  background: var(--grass);
  color: var(--white);
  cursor: pointer;
  font-family: var(--font-pixel);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.1s ease, filter 0.15s ease;
}
.sound-btn:hover:not(:disabled) {
  filter: brightness(1.1);
}
.sound-btn:active:not(:disabled) {
  transform: scale(0.96);
}
.sound-btn:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.sound-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.sound-btn.playing {
  background: var(--brick-light);
}
.btn-icon,
.btn-label {
  font-size: 0.9rem;
}
.sound-status {
  font-size: 0.5rem;
  color: var(--brick-dark);
  min-height: 1em;
}
.status-playing {
  color: var(--grass);
  font-weight: bold;
}
.sound-placeholder-label {
  font-style: italic;
}
.progress-wrap {
  width: 100%;
  max-width: 120px;
}
.progress-track {
  height: 6px;
  background: var(--brick-dark);
  border: 2px solid var(--black);
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: var(--grass);
  transition: width 0.15s linear;
}
.sound-error {
  font-size: 0.5rem;
  color: var(--brick-dark);
  margin: 0;
  max-width: 120px;
  text-align: center;
}
</style>
