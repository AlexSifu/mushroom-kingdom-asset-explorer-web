<template>
  <Transition name="powerup-overlay">
    <div
      v-if="show"
      class="powerup-overlay"
      role="presentation"
      aria-hidden="true"
    >
      <div class="powerup-content">
        <div class="powerup-icon">🍄</div>
        <p class="powerup-text">¡Power-up!</p>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  done: []
}>()

const DURATION_MS = 750

watch(() => props.show, (visible) => {
  if (!visible) return
  const t = setTimeout(() => emit('done'), DURATION_MS)
  onUnmounted(() => clearTimeout(t))
}, { immediate: true })
</script>

<style scoped>
.powerup-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(92, 148, 252, 0.85);
  pointer-events: none;
}

.powerup-content {
  animation: powerup-grow 750ms ease-out forwards;
  text-align: center;
}

.powerup-icon {
  font-size: 4rem;
  line-height: 1;
  filter: drop-shadow(0 0 8px var(--gold));
}

.powerup-text {
  font-family: var(--font-pixel);
  font-size: 0.75rem;
  margin: 0.5rem 0 0;
  color: var(--black);
}

@keyframes powerup-grow {
  0% {
    transform: scale(0.9);
    opacity: 0.6;
  }
  35% {
    transform: scale(1.05);
    opacity: 1;
  }
  55% {
    transform: scale(0.98);
  }
  75% {
    transform: scale(1.02);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.powerup-overlay-enter-active,
.powerup-overlay-leave-active {
  transition: opacity 0.15s ease;
}
.powerup-overlay-enter-from,
.powerup-overlay-leave-to {
  opacity: 0;
}
</style>
