<template>
  <div class="page-auth">
    <div class="card brick-box">
      <h1>🍄 Registro</h1>
      <form @submit.prevent="submit" class="form">
        <label>Nombre</label>
        <input v-model="name" type="text" required placeholder="Mario" aria-label="Nombre" autocomplete="name" />
        <label>Email</label>
        <input v-model="email" type="email" required placeholder="mario@mk.com" aria-label="Email" autocomplete="email" />
        <label>Contraseña</label>
        <input v-model="password" type="password" required minlength="8" aria-label="Contraseña" autocomplete="new-password" />
        <label>Confirmar contraseña</label>
        <input v-model="passwordConfirmation" type="password" required aria-label="Confirmar contraseña" autocomplete="new-password" />
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <button type="submit" class="btn brick-box" :disabled="loading" aria-label="Registrarse">Registrarme</button>
      </form>
      <p class="foot">
        ¿Ya tienes cuenta? <NuxtLink to="/login">Entra</NuxtLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const error = ref('')
const loading = ref(false)

const authStore = useAuthStore()
const { post } = useApi()
const router = useRouter()

async function submit() {
  error.value = ''
  if (password.value !== passwordConfirmation.value) {
    error.value = 'Las contraseñas no coinciden'
    return
  }
  loading.value = true
  try {
    const data = await post<{ user: { id: number; name: string; email: string }; token: string }>(
      '/api/register',
      {
        name: name.value,
        email: email.value,
        password: password.value,
        password_confirmation: passwordConfirmation.value,
      }
    )
    authStore.setAuth(data.token, data.user)
    await authStore.fetchBagCount()
    router.push('/assets')
  } catch (e: any) {
    error.value = e?.message || 'Error al registrarse'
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
