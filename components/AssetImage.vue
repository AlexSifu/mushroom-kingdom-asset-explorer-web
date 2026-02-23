<template>
  <div class="asset-image-wrap" :class="{ 'has-error': imgError }">
    <img
      v-if="!imgError && src"
      ref="imgRef"
      :src="src"
      :alt="alt"
      class="sprite-preview asset-img"
      :class="{ 'min-size': true }"
      loading="lazy"
      @load="onLoad"
      @error="onError"
    />
    <div v-else class="sprite-placeholder" :aria-label="alt || 'Sprite'">
      <span class="placeholder-text">?</span>
      <span class="placeholder-badge">No image</span>
    </div>
    <span v-if="src && !imgError && isTinyPlaceholder" class="asset-badge">1×1 placeholder</span>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  path: string | null | undefined
  alt?: string
}>(), { alt: '' })

const { buildAssetUrl } = useAssetUrl()
const imgError = ref(false)
const isTinyPlaceholder = ref(false)
const imgRef = ref<HTMLImageElement | null>(null)

const src = computed(() => buildAssetUrl(props.path))

watch(() => props.path, () => {
  imgError.value = false
  isTinyPlaceholder.value = false
})

function onLoad() {
  const el = imgRef.value
  if (el && el.naturalWidth <= 1 && el.naturalHeight <= 1) {
    isTinyPlaceholder.value = true
  }
}

function onError() {
  imgError.value = true
  isTinyPlaceholder.value = false
  if (import.meta.dev) {
    try {
      useAssetDebug().setLastImageError(src.value, 'Load failed')
    } catch (_) {}
  }
}
</script>

<style scoped>
.asset-image-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 96px;
  position: relative;
}
.asset-img {
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  min-width: 96px;
  min-height: 96px;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
.sprite-placeholder {
  width: 100%;
  height: 100%;
  min-height: 96px;
  background: var(--brick-dark);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  border: 2px dashed var(--brick);
}
.placeholder-text {
  font-size: 1.5rem;
  color: var(--brick-light);
}
.placeholder-badge {
  font-size: 0.5rem;
  color: var(--brick);
}
.asset-badge {
  position: absolute;
  bottom: 2px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.45rem;
  color: var(--brick-dark);
  background: var(--white);
  padding: 1px 4px;
  white-space: nowrap;
}
</style>
