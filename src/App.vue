<script setup>
import NavBar from './components/NavBar.vue'
</script>

<template>
  <div class="d-flex flex-column min-vh-100 bg-light text-dark">
    <header>
      <NavBar />
    </header>

    <main class="py-4 flex-grow-1">
      <router-view></router-view>
    </main>

    <footer class="mt-auto py-3 bg-dark text-white-50 text-center border-top">
      <div class="container">
        <p class="mb-1 small">Sistema Meteorológico de Alta Precisión Chilena</p>
        <small>© 2026 Desarrollado por Sylvia Varela — Vue 3 SPA</small>
      </div>
    </footer>
  </div>
</template>

<style scoped></style>
