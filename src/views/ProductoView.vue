<script setup>
import { clientWeatherService } from '@/services/weatherService'
import { ref, computed, onMounted } from 'vue'
import dataClima from '@/data/clima.json'

const props = defineProps({
  id: {
    type: [String, Number],
    required: true,
  },
})

const lugar = ref(null)
const cargando = ref(true)

const bannerStyle = computed(() => ({
  backgroundImage: `url('${lugar.value ? lugar.value.imagen : ''}')`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
}))

const stats = computed(() => {
  if (!lugar.value)
    return {
      maxAbs: 0,
      minAbs: 0,
      promMax: 0,
      diasSoleados: 0,
      diasNublados: 0,
      diasLluviosos: 0,
    }
  let maxAbs = -Infinity,
    minAbs = Infinity,
    sumaMax = 0
  let diasSoleados = 0,
    diasNublados = 0,
    diasLluviosos = 0

  lugar.value.pronosticoSemanal.forEach((d) => {
    if (d.max > maxAbs) maxAbs = d.max
    if (d.min < minAbs) minAbs = d.min
    sumaMax += d.max
    if (d.estado === 'Soleado') diasSoleados++
    else if (d.estado === 'Nublado') diasNublados++
    else if (d.estado === 'Lluvioso' || d.estado === 'Chubascos') diasLluviosos++
  })

  return {
    maxAbs,
    minAbs,
    promMax: (sumaMax / lugar.value.pronosticoSemanal.length).toFixed(1),
    diasSoleados,
    diasNublados,
    diasLluviosos,
  }
})

const alertaEcologica = computed(() => {
  if (!lugar.value) return ''
  const esAntartica = lugar.value.nombre.includes('Antártica')
  const primerDia = lugar.value.pronosticoSemanal[0] || { uv: 0 }

  if (esAntartica && stats.value.maxAbs > 0) {
    return `🌎 Reflexión Ecológica en la Antártica: Se registran temperaturas sobre los 0°C (${stats.value.maxAbs}°C). El derretimiento acelerado de los polos es una realidad.`
  } else if (stats.value.promMax > 26 || primerDia.uv >= 9) {
    return `🔥 Advertencia de Estrés Térmico: Los índices de radiación UVB están alcanzando máximas históricas debido al debilitamiento de la capa de ozono.`
  } else if (stats.value.diasLluviosos >= 4) {
    return `🌧️ Fenómenos Climáticos Extremos: Las lluvias intensas concentradas en pocos días son una consecuencia de la inestabilidad por cambio climático.`
  }
  return `🍃 El clima está cambiando de forma silenciosa. Cuidar los recursos hídricos es responsabilidad de todas y todos.`
})

const sugerenciaPaseo = computed(() => {
  if (!lugar.value) return ''
  const primerDia = lugar.value.pronosticoSemanal[0] || { uv: 0 }
  if (primerDia.uv >= 8)
    return `⚠️ Alerta de Radiación UVB Alta: índice de nivel ${primerDia.uv}. Usa protector solar FPS 50.`
  if (stats.value.promMax > 25)
    return `🔥 Alerta de Calor: Promedio de ${stats.value.promMax}°C. Mantente con hidratación constante.`
  if (stats.value.diasLluviosos >= 3)
    return `🌧️ Alerta Lluviosa: Se detectan ${stats.value.diasLluviosos} días de precipitaciones. Prefiere panoramas bajo techo.`
  return '☀️ Condiciones Estables: Tiempo idóneo para caminatas recreativas al aire libre.'
})

const tipoAlertaSugerencia = computed(() => {
  if (!lugar.value) return 'alert-success'
  const primerDia = lugar.value.pronosticoSemanal[0] || { uv: 0 }
  if (primerDia.uv >= 8 || stats.value.promMax > 25) return 'alert-warning'
  if (stats.value.diasLluviosos >= 3) return 'alert-danger'
  return 'alert-success'
})

const determinarIconoSemana = (estado) => {
  if (estado === 'Nublado') return 'fa-cloud'
  if (estado === 'Lluvioso') return 'fa-cloud-showers-heavy'
  if (estado === 'Nieve') return 'fa-snowflake'
  return 'fa-sun'
}

const colorTextoUv = (uv) => {
  if (uv >= 3 && uv <= 5) return 'text-warning'
  if (uv >= 6 && uv <= 7) return 'text-warning fw-bold'
  if (uv >= 8) return 'text-danger fw-bold'
  return 'text-success'
}

onMounted(async () => {
  try {
    const baseLugar = dataClima.find((l) => l.id === parseInt(props.id))
    lugar.value = await clientWeatherService.fetchWeather(baseLugar)
  } catch (e) {
    console.error('Error cargando producto:', e)
  } finally {
    cargando.value = false
  }
})
</script>

<template>
  <section class="container">
    <router-link to="/catalogo" class="btn btn-outline-primary mb-4 shadow-sm">
      <i class="fa-solid fa-arrow-left"></i> Volver al Catálogo
    </router-link>

    <div v-if="cargando" class="text-center text-dark my-5">
      <div class="spinner-border text-info mb-3" role="status"></div>
      <h5>Descargando series históricas y telemetría...</h5>
    </div>

    <div v-else-if="lugar" class="row justify-content-center">
      <div class="col-12 mb-4">
        <div
          class="card bg-dark text-white border-0 rounded overflow-hidden shadow"
          :style="bannerStyle"
        >
          <div
            class="card-body d-flex flex-column justify-content-end p-4 h-100"
            style="background-color: rgba(0, 0, 0, 0.5); min-height: 220px"
          >
            <h2 class="display-5 fw-bold mb-1">
              {{ lugar.nombre }}
            </h2>
            <p class="lead mb-0">
              <i :class="lugar.icono"></i> Lectura Actual: {{ lugar.tempActual }}°C —
              {{ lugar.estadoActual }}
            </p>
          </div>
        </div>
      </div>

      <div class="col-12 mb-4">
        <div
          class="alert alert-success text-dark rounded shadow-sm p-3 m-0"
          style="background-color: #e8f5e9; border-left: 5px solid #2e7d32"
        >
          <h5 class="fw-bold text-success mb-1">
            <i class="fa-solid fa-earth-americas"></i> Conciencia Ambiental y Cambio Climático:
          </h5>
          <p class="mb-0 fs-6">{{ alertaEcologica }}</p>
        </div>
      </div>

      <div class="col-12 mb-4">
        <div :class="['alert', tipoAlertaSugerencia, 'text-dark rounded shadow-sm p-3 m-0']">
          <h5 class="fw-bold mb-1">
            <i class="fa-solid fa-triangle-exclamation"></i>
            Sugerencia Operativa de Paseo:
          </h5>
          <p class="mb-0 fs-6">{{ sugerenciaPaseo }}</p>
        </div>
      </div>

      <div class="col-12 mb-4">
        <h4 class="mb-3 text-dark fw-bold">
          <i class="fa-solid fa-calendar-days text-primary"></i>
          Tendencia de la Semana Completa
        </h4>
        <div
          class="row row-cols-2 row-cols-md-4 row-cols-lg-7 g-2 justify-content-center w-100 m-0"
        >
          <div v-for="p in lugar.pronosticoSemanal" :key="p.dia" class="col">
            <div class="p-2 text-center text-dark bg-white rounded shadow-sm border h-100">
              <span class="fw-bold d-block text-secondary mb-1">{{ p.dia }}</span>
              <i
                :class="[
                  'fa-solid',
                  determinarIconoSemana(p.estado),
                  'my-2 text-primary d-block fs-5',
                ]"
              ></i>
              <span class="text-danger fw-bold d-block small">Máx: {{ p.max }}°C</span>
              <span class="text-muted d-block mb-2" style="font-size: 0.8rem"
                >Mín: {{ p.min }}°C</span
              >

              <div
                class="text-muted text-start border-top pt-2"
                style="font-size: 0.75rem; line-height: 1.35"
              >
                <span :class="['d-block', colorTextoUv(p.uv)]"
                  ><i class="fa-solid fa-sun-plant-wilt"></i> UV: índ. {{ p.uv }}</span
                >
                <span class="d-block"
                  ><i class="fa-solid fa-temperature-three-quarters text-warning"></i> St:
                  {{ p.sensacion }}°C</span
                >
                <span class="d-block"
                  ><i class="fa-solid fa-gauge text-success"></i> {{ p.presion }} hPa</span
                >
                <span class="d-block"
                  ><i class="fa-solid fa-droplet text-info"></i> Hum: {{ p.humedad }}%</span
                >
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12">
        <h4 class="mb-3 text-dark fw-bold">
          <i class="fa-solid fa-chart-line text-primary"></i> Métricas & Estadísticas de la Semana
        </h4>
        <div class="row g-3 text-dark text-center mb-3">
          <div class="col-md-4">
            <div class="p-3 bg-light rounded border shadow-sm">
              <span class="text-muted small fw-bold d-block text-uppercase">Máxima Absoluta</span>
              <span class="h4 fw-bold text-danger">{{ stats.maxAbs }}°C</span>
            </div>
          </div>
          <div class="col-md-4">
            <div class="p-3 bg-light rounded border shadow-sm">
              <span class="text-muted small fw-bold d-block text-uppercase">Mínima Absoluta</span>
              <span class="h4 fw-bold text-primary">{{ stats.minAbs }}°C</span>
            </div>
          </div>
          <div class="col-md-4">
            <div class="p-3 bg-light rounded border shadow-sm">
              <span class="text-muted small fw-bold d-block text-uppercase">Promedio Máximas</span>
              <span class="h4 fw-bold text-success">{{ stats.promMax }}°C</span>
            </div>
          </div>
        </div>
        <div class="p-3 bg-dark text-white rounded border shadow-sm">
          <span class="text-muted small fw-bold d-block text-uppercase text-center mb-2"
            >Frecuencia Climática Semanal</span
          >
          <div class="d-flex justify-content-around">
            <span
              >☀️ Soleados: <strong>{{ stats.diasSoleados }} días</strong></span
            >
            <span
              >☁️ Nublados: <strong>{{ stats.diasNublados }} días</strong></span
            >
            <span
              >🌧️ Lluviosos: <strong>{{ stats.diasLluviosos }} días</strong></span
            >
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
