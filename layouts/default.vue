<template>
  <div class="app-layout mk-bg">
    <div class="mk-bg-clouds" aria-hidden="true" />
    <div class="mk-bg-bricks" aria-hidden="true" />
    <PowerUpOverlay :show="showPowerUp" @done="onPowerUpDone" />
    <header class="header brick-box" role="banner">
      <NuxtLink to="/assets" class="logo">🍄 MK Explorer</NuxtLink>
      <nav class="nav" aria-label="Principal">
        <NuxtLink to="/assets">Assets</NuxtLink>
        <NuxtLink v-if="isDev" to="/debug">Debug</NuxtLink>
        <NuxtLink v-if="authStore.isLoggedIn" to="/bag">
          🎒 Mochila ({{ authStore.bagCount }})
        </NuxtLink>
        <template v-if="authStore.isLoggedIn">
          <span class="user" aria-hidden="true">{{ authStore.user?.name }}</span>
          <button
            type="button"
            class="btn brick-box"
            aria-label="Cerrar sesión"
            @click="authStore.logout()"
          >
            Salir
          </button>
        </template>
        <template v-else>
          <NuxtLink to="/login">Entrar</NuxtLink>
          <NuxtLink to="/register">Registro</NuxtLink>
        </template>
      </nav>
    </header>
    <main class="main" role="main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const authStore = useAuthStore()
const router = useRouter()
const { showPowerUp, finishPowerUp } = useLoginPowerUp()
const isDev = import.meta.dev

function onPowerUpDone() {
  finishPowerUp()
  router.push('/assets')
}
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.5rem;
  margin: 0.5rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.logo {
  font-size: 0.9rem;
  color: var(--black);
  text-decoration: none;
}
.logo:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}
.nav a {
  color: var(--black);
  text-decoration: none;
  font-size: 0.65rem;
}
.nav a:hover {
  text-decoration: underline;
}
.nav a.router-link-active {
  text-decoration: underline;
  font-weight: bold;
}
.nav a:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.user {
  font-size: 0.6rem;
  color: var(--brick-dark);
}
.btn {
  font-family: var(--font-pixel);
  font-size: 0.6rem;
  padding: 0.4rem 0.6rem;
  border: none;
  background: var(--brick);
  color: var(--white);
  cursor: pointer;
}
.btn:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 2px;
}
.main {
  flex: 1;
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}
</style>
