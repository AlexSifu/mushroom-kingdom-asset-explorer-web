<template>
  <div class="assets-page">
    <h1 class="page-title">Repositorio de Assets</h1>
    <div class="filters brick-box">
      <select v-model="filterType" class="select" aria-label="Filtrar por tipo">
        <option value="">Todos</option>
        <option value="sprite">Sprites</option>
        <option value="sound">Sonidos</option>
      </select>
      <input
        v-model="search"
        type="search"
        placeholder="Buscar por nombre o tag..."
        class="search-input"
        aria-label="Buscar assets"
      />
    </div>
    <div v-if="loading" class="loading-state brick-box" aria-live="polite">
      <span class="loading-dots">Cargando...</span>
    </div>
    <div v-else-if="error" class="error-state brick-box" role="alert">
      {{ error }}
    </div>
    <div v-else-if="!assets.length" class="empty-state brick-box">
      No hay assets que coincidan.
    </div>
    <div v-else class="grid">
      <article
        v-for="asset in assets"
        :key="asset.id"
        class="card brick-box mk-card-hover"
      >
        <NuxtLink :to="`/assets/${asset.id}`" class="card-link">
          <div v-if="asset.type === 'sprite'" class="preview sprite">
            <AssetImage :path="asset.preview_path || asset.file_path" :alt="asset.name" />
          </div>
          <div v-else class="preview sound">
            <SoundButton
              :file-path="asset.file_path"
              :asset-name="asset.name"
              :duration-ms="asset.duration_ms"
            />
          </div>
          <h3 class="card-title">{{ asset.name }}</h3>
          <p class="tags">{{ (asset.tags || []).join(', ') }}</p>
        </NuxtLink>
        <div v-if="authStore.isLoggedIn" class="card-actions">
          <button
            v-if="!bagIds.has(asset.id)"
            class="btn-small brick-box mk-btn-press"
            aria-label="Añadir a mochila"
            @click.prevent="addToBag(asset.id)"
          >
            + Mochila
          </button>
          <button
            v-else
            class="btn-small out mk-btn-press"
            aria-label="Quitar de mochila"
            @click.prevent="removeFromBag(asset.id)"
          >
            Quitar
          </button>
        </div>
      </article>
    </div>
    <div v-if="toastVisible" class="mk-toast" role="status" aria-live="polite">Added to Bag!</div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

interface Asset {
  id: number
  type: string
  name: string
  tags: string[]
  file_path: string | null
  preview_path: string | null
  duration_ms?: number
}

const authStore = useAuthStore()
const { get } = useApi()

const assets = ref<Asset[]>([])
const loading = ref(true)
const error = ref('')
const filterType = ref('')
const search = ref('')
const bagIds = ref<Set<number>>(new Set())
const toastVisible = ref(false)
let toastTimer: ReturnType<typeof setTimeout> | null = null

async function fetchAssets() {
  loading.value = true
  error.value = ''
  try {
    const params = new URLSearchParams()
    if (filterType.value) params.set('type', filterType.value)
    if (search.value) params.set('q', search.value)
    const data = await get<{ data: Asset[] }>(`/api/assets?${params}`)
    assets.value = data.data || []
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Error al cargar assets'
  } finally {
    loading.value = false
  }
}

async function fetchBagIds() {
  if (!authStore.isLoggedIn) return
  try {
    const data = await get<{ data: Asset[] }>('/api/bag')
    bagIds.value = new Set((data.data || []).map((a: Asset) => a.id))
  } catch (_) {
    bagIds.value = new Set()
  }
}

async function addToBag(id: number) {
  if (!authStore.isLoggedIn) return
  try {
    await useApi().post(`/api/bag/${id}`)
    bagIds.value = new Set([...bagIds.value, id])
    await authStore.fetchBagCount(true)
    if (toastTimer) clearTimeout(toastTimer)
    toastVisible.value = true
    toastTimer = setTimeout(() => {
      toastVisible.value = false
      toastTimer = null
    }, 2000)
  } catch (_) {}
}

async function removeFromBag(id: number) {
  try {
    await useApi().delete(`/api/bag/${id}`)
    bagIds.value = new Set([...bagIds.value].filter((x) => x !== id))
    await authStore.fetchBagCount(true)
  } catch (_) {}
}

watch([filterType, search], () => fetchAssets(), { immediate: false })

onMounted(() => {
  fetchAssets()
  fetchBagIds()
})
</script>

<style scoped>
.assets-page {
  padding: 0.5rem 0;
}
.page-title {
  font-size: 0.85rem;
  margin: 0 0 1rem;
}
.filters {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
.select,
.search-input {
  font-family: var(--font-pixel);
  font-size: 0.6rem;
  padding: 0.4rem 0.6rem;
  border: 3px solid var(--brick-dark);
  background: var(--white);
}
.select:focus-visible,
.search-input:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.search-input {
  min-width: 200px;
}
.loading-state,
.error-state,
.empty-state {
  padding: 1rem;
  margin-top: 1rem;
  font-size: 0.65rem;
}
.error-state {
  color: var(--brick-dark);
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 1rem;
}
.card {
  padding: 0.75rem;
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
.preview :deep(.asset-image-wrap) {
  width: 100%;
  height: 100%;
}
.card-title {
  font-size: 0.6rem;
  margin: 0 0 0.25rem;
  line-height: 1.4;
}
.tags {
  font-size: 0.5rem;
  color: var(--brick-dark);
  margin: 0;
}
.card-actions {
  margin-top: 0.5rem;
}
.btn-small {
  font-family: var(--font-pixel);
  font-size: 0.5rem;
  padding: 0.3rem 0.5rem;
  cursor: pointer;
  border: 2px solid var(--brick-dark);
  background: var(--brick);
  color: var(--white);
}
.btn-small:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}
.btn-small.out {
  background: transparent;
  color: var(--brick-dark);
}
</style>
