<script setup></script>

<template>
  <div class="container text-center my-5 py-5 bg-white rounded shadow-sm border">
    <h1 class="display-4 fw-bold text-primary mb-3">¡Bienvenido a Clima en Chile!</h1>
    <p class="lead text-muted mb-4">
      Monitorea en tiempo real los indicadores meteorológicos, índices UV y estadísticas ecológicas
      de nuestro territorio.
    </p>
    <router-link to="/catalogo" class="btn btn-primary btn-lg px-5 shadow-sm">
      <i class="fa-solid fa-list-check me-2"></i> Ver Catálogo de Estaciones
    </router-link>
  </div>
</template>
