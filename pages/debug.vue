<template>
  <div v-if="isDev" class="debug-page brick-box">
    <h2 class="debug-title">🔧 Debug (solo desarrollo)</h2>
    <dl class="debug-list">
      <dt>apiBase</dt>
      <dd><code>{{ debug.apiBase }}</code></dd>
      <dt>Ejemplo URL sprite</dt>
      <dd>
        <code>{{ debug.exampleSpriteUrl }}</code>
        <a :href="debug.exampleSpriteUrl" target="_blank" rel="noopener">Abrir</a>
      </dd>
      <dt>Ejemplo URL sound</dt>
      <dd>
        <code>{{ debug.exampleSoundUrl }}</code>
        <a :href="debug.exampleSoundUrl" target="_blank" rel="noopener">Abrir</a>
      </dd>
      <template v-if="debug.lastImageError.value">
        <dt>Último error imagen</dt>
        <dd>
          <code>{{ debug.lastImageError.value.url }}</code>
          <span v-if="debug.lastImageError.value.message"> — {{ debug.lastImageError.value.message }}</span>
        </dd>
      </template>
      <template v-if="debug.lastAudioError.value">
        <dt>Último error audio</dt>
        <dd>
          <code>{{ debug.lastAudioError.value.url }}</code>
          <span v-if="debug.lastAudioError.value.message"> — {{ debug.lastAudioError.value.message }}</span>
        </dd>
      </template>
    </dl>
    <button type="button" class="btn-small brick-box" @click="debug.clearErrors()">
      Limpiar errores
    </button>
  </div>
  <div v-else class="debug-page">
    <p>Página de debug solo disponible en desarrollo.</p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const isDev = import.meta.dev
const debug = useAssetDebug()
</script>

<style scoped>
.debug-page {
  padding: 1rem;
  margin: 1rem 0;
  font-size: 0.6rem;
}
.debug-title {
  font-size: 0.75rem;
  margin: 0 0 0.75rem;
}
.debug-list {
  margin: 0 0 0.75rem;
}
.debug-list dt {
  font-weight: bold;
  margin-top: 0.5rem;
}
.debug-list dd {
  margin-left: 1rem;
  word-break: break-all;
}
.debug-list dd code {
  background: var(--brick-dark);
  color: var(--white);
  padding: 2px 4px;
}
.debug-list a {
  margin-left: 0.5rem;
  color: var(--sky-dark);
}
</style>
