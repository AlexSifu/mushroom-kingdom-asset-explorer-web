<template>
  <div class="page-auth" :class="{ 'powerup-enter': powerup }">
    <div class="card brick-box">
      <h1>🍄 Entrar</h1>
      <form @submit.prevent="submit" class="form">
        <label>Email</label>
        <input v-model="email" type="email" required placeholder="mario@mk.com" aria-label="Email" autocomplete="email" />
        <label>Contraseña</label>
        <input v-model="password" type="password" required aria-label="Contraseña" autocomplete="current-password" />
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button type="submit" class="btn brick-box" :disabled="loading" aria-label="Iniciar sesión">Entrar</button>
      </form>
      <p class="foot">
        ¿No tienes cuenta? <NuxtLink to="/register">Regístrate</NuxtLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const powerup = ref(false)

const authStore = useAuthStore()
const { post } = useApi()
const router = useRouter()
const { triggerPowerUp } = useLoginPowerUp()
const loginFallbackTimer = ref<ReturnType<typeof setTimeout> | null>(null)

onMounted(() => {
  if (authStore.isLoggedIn) {
    router.replace('/assets')
    return
  }
  powerup.value = true
})

onUnmounted(() => {
  if (loginFallbackTimer.value) clearTimeout(loginFallbackTimer.value)
})

async function submit() {
  error.value = ''
  loading.value = true
  if (import.meta.dev) {
    incrementDevLoginSubmitCount()
    console.log('[mk-auth] login submit call #', getDevAuthLogCounts().loginSubmit)
  }
  try {
    const data = await post<{ user: { id: number; name: string; email: string }; token: string }>(
      '/api/login',
      { email: email.value, password: password.value }
    )
    authStore.setAuth(data.token, data.user)
    await authStore.fetchBagCount()
    triggerPowerUp()
    if (import.meta.client) {
      loginFallbackTimer.value = setTimeout(() => {
        if (useRoute().name === 'login') navigateTo('/assets')
      }, 1200)
    }
  } catch (e: any) {
    error.value = e?.message || 'Error al iniciar sesión'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.page-auth {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}
.card {
  max-width: 360px;
  width: 100%;
  padding: 1.5rem;
}
.card h1 {
  font-size: 0.9rem;
  margin: 0 0 1rem;
  text-align: center;
}
.form label {
  display: block;
  font-size: 0.6rem;
  margin-top: 0.75rem;
}
.form input {
  width: 100%;
  font-family: var(--font-pixel);
  font-size: 0.6rem;
  padding: 0.5rem;
  margin-top: 0.25rem;
  border: 3px solid var(--brick-dark);
  image-rendering: pixelated;
}
.form .btn {
  margin-top: 1rem;
  width: 100%;
  font-family: var(--font-pixel);
  font-size: 0.65rem;
  padding: 0.6rem;
  cursor: pointer;
  border: 3px solid var(--brick-dark);
  background: var(--brick);
  color: var(--white);
}
.form .btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
.error {
  color: var(--brick-dark);
  font-size: 0.55rem;
  margin-top: 0.5rem;
}
.foot {
  font-size: 0.55rem;
  margin-top: 1rem;
  text-align: center;
}
.foot a {
  color: var(--brick-dark);
}
</style>
