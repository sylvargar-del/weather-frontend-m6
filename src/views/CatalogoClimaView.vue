<script setup>
import { clientWeatherService } from '@/services/weatherService'
import { ref, computed, onMounted } from 'vue'
import dataClima from '@/data/clima.json'

const lugaresBase = ref([])
const filtroBusqueda = ref('')
const cargando = ref(true)

const lugaresFiltrados = computed(() =>
  lugaresBase.value.filter((l) =>
    l.nombre.toLowerCase().includes(filtroBusqueda.value.toLowerCase()),
  ),
)

onMounted(async () => {
  try {
    lugaresBase.value = await Promise.all(
      dataClima.map((lugar) => clientWeatherService.fetchWeather(lugar)),
    )
  } catch (error) {
    console.error('Error al montar catálogo:', error.message)
  } finally {
    cargando.value = false
  }
})
</script>

<template>
  <section class="container">
    <h1 class="text-center mb-2 display-5 fw-bold text-primary">Catálogo Estaciones</h1>
    <p class="text-center mb-4 text-muted">
      Haz clic en cualquier locación para analizar sus variables en profundidad
    </p>

    <div class="row justify-content-center mb-5">
      <div class="col-md-6">
        <div class="input-group shadow-sm">
          <span class="input-group-text bg-white border-end-0 text-muted">
            <i class="fa-solid fa-magnifying-glass"></i>
          </span>
          <input
            v-model="filtroBusqueda"
            type="text"
            class="form-control border-start-0 ps-1"
            placeholder="Buscar ciudad de Chile..."
          />
        </div>
      </div>
    </div>

    <div v-if="cargando" class="text-center text-dark my-5">
      <div class="spinner-border text-primary mb-3" role="status"></div>
      <h5>Estableciendo enlace con servidores de Meteosource...</h5>
    </div>

    <div v-else class="row g-4">
      <div v-for="lugar in lugaresFiltrados" :key="lugar.id" class="col-md-4 col-sm-6">
        <router-link :to="'/producto/' + lugar.id" class="text-decoration-none">
          <div
            class="place-card position-relative overflow-hidden p-4 rounded shadow-sm mb-3 bg-white border-start border-primary border-5"
          >
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h3 class="h5 mb-0 text-dark fw-bold">
                {{ lugar.nombre }}
              </h3>
              <i :class="[lugar.icono, 'text-warning fs-4']"></i>
            </div>
            <p class="display-6 fw-bold mb-1 text-primary">{{ lugar.tempActual }}°C</p>
            <span class="badge bg-secondary">{{ lugar.estadoActual }}</span>
          </div>
        </router-link>
      </div>
    </div>

    <div
      v-show="!cargando && lugaresFiltrados.length === 0"
      class="alert alert-light text-center border p-4 mt-3"
    >
      <p class="mb-0 text-muted">No encontramos coincidencias para "{{ filtroBusqueda }}".</p>
    </div>
  </section>
</template>

<style scoped>
.place-card {
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  cursor: pointer;
}
.place-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}
</style>
