<script setup></script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm">
    <div class="container">
      <router-link class="navbar-brand fw-bold text-warning" to="/">
        <i class="fa-solid fa-cloud-sun-rain"></i> Clima en Chile
      </router-link>
      <div class="navbar-nav ms-auto">
        <router-link class="nav-link mx-2" to="/">Inicio</router-link>
        <router-link class="nav-link mx-2" to="/catalogo">Estaciones</router-link>
      </div>
    </div>
  </nav>
</template>

<style scoped></style>
