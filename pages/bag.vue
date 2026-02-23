<template>
  <div class="bag-page">
    <h1 class="page-title">🎒 Mi Mochila</h1>
    <template v-if="!authStore.isLoggedIn">
      <p class="msg">Inicia sesión para ver tu mochila.</p>
      <NuxtLink to="/login" class="btn brick-box">Entrar</NuxtLink>
    </template>
    <template v-else>
      <div v-if="bagItems.length" class="mix-preview brick-box">
        <h2 class="mix-title">Asset Mix Preview</h2>
        <div v-if="sounds.length" class="mix-row">
          <button
            type="button"
            class="btn brick-box play-all"
            :disabled="isPlayingAll"
            aria-label="Reproducir todos los sonidos en cola"
            @click="playAllSounds"
          >
            {{ isPlayingAll ? '⏸ Reproduciendo...' : '▶ Play All (sonidos)' }}
          </button>
          <p v-if="playAllError" class="mix-error" role="alert">{{ playAllError }}</p>
        </div>
        <div v-if="sprites.length" class="mix-row sprites">
          <label class="zoom-toggle">
            <input v-model="spriteZoom2" type="checkbox" />
            Zoom x2
          </label>
          <div class="sprite-grid" :class="{ 'zoom-2': spriteZoom2 }">
            <div v-for="s in sprites" :key="s.id" class="sprite-cell">
              <AssetImage :path="s.preview_path || s.file_path" :alt="s.name" />
            </div>
          </div>
        </div>
      </div>
      <div v-if="loading" class="loading-state brick-box" aria-live="polite">Cargando...</div>
      <div v-else-if="bagItems.length === 0" class="empty-state brick-box">
        Tu mochila está vacía. Añade assets desde el listado.
      </div>
      <div v-else class="grid">
        <article v-for="item in bagItems" :key="item.id" class="card brick-box">
          <NuxtLink :to="`/assets/${item.id}`" class="card-link">
            <div v-if="item.type === 'sprite'" class="preview sprite">
              <AssetImage :path="item.preview_path || item.file_path" :alt="item.name" />
            </div>
            <div v-else class="preview sound">
              <SoundButton
                :file-path="item.file_path"
                :asset-name="item.name"
                :duration-ms="item.duration_ms"
              />
            </div>
            <h3 class="card-title">{{ item.name }}</h3>
          </NuxtLink>
          <button
            type="button"
            class="btn-small out"
            aria-label="Quitar de mochila"
            @click="remove(item.id)"
          >
            Quitar
          </button>
        </article>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

interface Asset {
  id: number
  type: string
  name: string
  tags?: string[]
  file_path: string | null
  preview_path: string | null
  duration_ms?: number
}

const { buildAssetUrl } = useAssetUrl()
const authStore = useAuthStore()
const { get, delete: del } = useApi()

const bagItems = ref<Asset[]>([])
const loading = ref(true)
const spriteZoom2 = ref(false)
const isPlayingAll = ref(false)
const playAllError = ref('')

const sounds = computed(() => bagItems.value.filter((a) => a.type === 'sound'))
const sprites = computed(() => bagItems.value.filter((a) => a.type === 'sprite'))

let playAllQueue: string[] = []
let playAllIndex = 0
let currentPlaying: HTMLAudioElement | null = null

function playNextInQueue() {
  if (playAllIndex >= playAllQueue.length) {
    isPlayingAll.value = false
    playAllError.value = ''
    currentPlaying = null
    return
  }
  const url = playAllQueue[playAllIndex]
  const audio = new Audio(url)
  currentPlaying = audio
  audio.onended = () => {
    playAllIndex++
    playNextInQueue()
  }
  audio.onerror = () => {
    playAllError.value = `Error en pista ${playAllIndex + 1}`
    playAllIndex++
    playNextInQueue()
  }
  audio.play().catch(() => {
    playAllError.value = 'No se pudo reproducir'
    playAllIndex++
    playNextInQueue()
  })
}

function playAllSounds() {
  playAllError.value = ''
  const urls = sounds.value
    .map((s) => buildAssetUrl(s.file_path))
    .filter(Boolean)
  if (urls.length === 0) {
    playAllError.value = 'No hay sonidos en la mochila'
    return
  }
  if (currentPlaying) {
    currentPlaying.pause()
    currentPlaying = null
  }
  playAllQueue = urls
  playAllIndex = 0
  isPlayingAll.value = true
  playNextInQueue()
}

async function remove(id: number) {
  try {
    await del(`/api/bag/${id}`)
    bagItems.value = bagItems.value.filter((a) => a.id !== id)
    await authStore.fetchBagCount(true)
  } catch (_) {}
}

onMounted(async () => {
  if (!authStore.isLoggedIn) {
    loading.value = false
    return
  }
  try {
    const data = await get<{ data: Asset[] }>('/api/bag')
    bagItems.value = data.data || []
  } catch (_) {
    bagItems.value = []
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.bag-page {
  padding: 0.5rem 0;
}
.page-title {
  font-size: 0.85rem;
  margin: 0 0 1rem;
}
.mix-title {
  font-size: 0.7rem;
  margin: 0 0 0.75rem;
}
.mix-preview {
  padding: 1rem;
  margin-bottom: 1.5rem;
}
.mix-row {
  margin-bottom: 0.75rem;
}
.mix-row.sprites {
  margin-top: 0.75rem;
}
.play-all {
  font-family: var(--font-pixel);
  font-size: 0.65rem;
  padding: 0.5rem 0.8rem;
  cursor: pointer;
  border: 3px solid var(--brick-dark);
  background: var(--grass);
  color: var(--white);
}
.play-all:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.play-all:disabled {
  opacity: 0.8;
  cursor: wait;
}
.mix-error {
  font-size: 0.55rem;
  color: var(--brick-dark);
  margin: 0.5rem 0 0;
}
.zoom-toggle {
  font-size: 0.6rem;
  display: inline-block;
  margin-bottom: 0.5rem;
  cursor: pointer;
}
.zoom-toggle:focus-within {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}
.sprite-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 0.5rem;
}
.sprite-grid.zoom-2 .sprite-cell :deep(.asset-img),
.sprite-grid.zoom-2 .sprite-cell :deep(.sprite-placeholder) {
  image-rendering: pixelated;
  transform: scale(2);
  transform-origin: top left;
}
.sprite-cell {
  background: var(--brick-dark);
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.sprite-cell :deep(.asset-image-wrap) {
  width: 100%;
  height: 100%;
}
.msg,
.empty-state {
  font-size: 0.65rem;
  margin-bottom: 1rem;
}
.loading-state {
  padding: 1rem;
  font-size: 0.65rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 1rem;
}
.card {
  padding: 0.75rem;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 0 var(--brick-dark);
}
.card-link {
  text-decoration: none;
  color: inherit;
  display: block;
}
.card-link:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.preview {
  width: 100%;
  aspect-ratio: 1;
  background: var(--brick-dark);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.5rem;
  overflow: hidden;
}
.card-title {
  font-size: 0.6rem;
  margin: 0 0 0.5rem;
}
.btn-small.out {
  font-family: var(--font-pixel);
  font-size: 0.5rem;
  padding: 0.3rem 0.5rem;
  cursor: pointer;
  background: transparent;
  border: 2px solid var(--brick-dark);
  color: var(--brick-dark);
}
.btn-small.out:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}
</style>
