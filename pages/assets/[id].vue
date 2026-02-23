<template>
  <div v-if="loading" class="loading-state brick-box" aria-live="polite">Cargando...</div>
  <div v-else-if="error" class="error-state brick-box" role="alert">{{ error }}</div>
  <div v-else-if="asset" class="detail brick-box">
    <NuxtLink to="/assets" class="back">← Volver</NuxtLink>
    <h1 class="detail-title">{{ asset.name }}</h1>
    <p class="meta">Tipo: {{ asset.type }} · Tags: {{ (asset.tags || []).join(', ') }}</p>
    <div v-if="asset.type === 'sprite'" class="preview-wrap">
      <div class="sprite-frame" :class="{ 'sprite-zoom-2': zoom2 }">
        <AssetImage :path="asset.preview_path || asset.file_path" :alt="asset.name" />
      </div>
      <button
        type="button"
        class="btn brick-box zoom-btn"
        :aria-label="zoom2 ? 'Zoom x1' : 'Zoom x2'"
        @click="zoom2 = !zoom2"
      >
        Zoom x{{ zoom2 ? 1 : 2 }}
      </button>
    </div>
    <div v-else class="preview-wrap sound">
      <SoundButton
        :file-path="asset.file_path"
        :asset-name="asset.name"
        :duration-ms="asset.duration_ms"
      />
    </div>
    <div v-if="authStore.isLoggedIn" class="actions">
      <button
        v-if="!inBag"
        class="btn brick-box"
        aria-label="Añadir a mochila"
        @click="addToBag"
      >
        + Añadir a Mochila
      </button>
      <button v-else class="btn out" aria-label="Quitar de mochila" @click="removeFromBag">
        Quitar de Mochila
      </button>
    </div>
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

const route = useRoute()
const authStore = useAuthStore()
const { get, post, delete: del } = useApi()

const asset = ref<Asset | null>(null)
const loading = ref(true)
const error = ref('')
const zoom2 = ref(false)
const inBag = ref(false)

async function addToBag() {
  if (!asset.value) return
  try {
    await post(`/api/bag/${asset.value.id}`)
    inBag.value = true
    await authStore.fetchBagCount(true)
  } catch (_) {}
}

async function removeFromBag() {
  if (!asset.value) return
  try {
    await del(`/api/bag/${asset.value.id}`)
    inBag.value = false
    await authStore.fetchBagCount(true)
  } catch (_) {}
}

onMounted(async () => {
  const id = route.params.id as string
  try {
    const data = await get<{ data: Asset }>(`/api/assets/${id}`)
    asset.value = data.data
    if (authStore.isLoggedIn) {
      const bag = await get<{ data: Asset[] }>('/api/bag')
      inBag.value = (bag.data || []).some((a: Asset) => a.id === asset.value?.id)
    }
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'No encontrado'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.detail {
  padding: 1.5rem;
  max-width: 600px;
}
.back {
  font-size: 0.6rem;
  color: var(--brick-dark);
  margin-bottom: 1rem;
  display: inline-block;
}
.back:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.detail-title {
  font-size: 0.9rem;
  margin: 0 0 0.5rem;
}
.meta {
  font-size: 0.55rem;
  color: var(--brick-dark);
  margin: 0 0 1rem;
}
.preview-wrap {
  margin: 1rem 0;
  background: var(--brick-dark);
  padding: 1rem;
  display: inline-block;
}
.sprite-frame {
  display: inline-block;
}
.sprite-frame:deep(.asset-image-wrap) {
  min-height: 120px;
}
.sprite-frame.sprite-zoom-2 :deep(.asset-img),
.sprite-frame.sprite-zoom-2 :deep(.sprite-placeholder) {
  image-rendering: pixelated;
  transform: scale(2);
  transform-origin: top left;
}
.zoom-btn {
  margin-top: 0.5rem;
  font-family: var(--font-pixel);
  font-size: 0.6rem;
  padding: 0.4rem 0.6rem;
  cursor: pointer;
  border: 3px solid var(--brick-dark);
  background: var(--brick);
  color: var(--white);
}
.zoom-btn:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.duration {
  font-size: 0.55rem;
  margin-top: 0.5rem;
}
.actions {
  margin-top: 1rem;
}
.actions .btn {
  font-family: var(--font-pixel);
  font-size: 0.65rem;
  padding: 0.5rem 0.8rem;
  cursor: pointer;
  border: 3px solid var(--brick-dark);
  background: var(--brick);
  color: var(--white);
}
.actions .btn:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.actions .btn.out {
  background: transparent;
  color: var(--brick-dark);
}
.loading-state,
.error-state {
  padding: 1rem;
  font-size: 0.65rem;
}
</style>
