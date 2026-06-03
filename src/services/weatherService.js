const DIAS_SEMANA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

const ESTADOS = [
  { claves: ['sunny', 'clear'], estado: 'Soleado' },
  { claves: ['cloud', 'overcast'], estado: 'Nublado' },
  { claves: ['rain', 'shower'], estado: 'Lluvioso' },
  { claves: ['snow', 'ice'], estado: 'Nieve' },
  { claves: ['wind'], estado: 'Viento' },
]

class WeatherService {
  constructor() {
    this.apiKey = 'v0f62rg8jnxw3ma7g44gmv3wx2qxs34lk3r238nu'
    this.baseUrl = 'https://www.meteosource.com/api/v1/free/point'
  }

  traducirEstado(summary) {
    if (!summary) return 'Despejado'
    const s = summary.toLowerCase()
    const match = ESTADOS.find(({ claves }) => claves.some((c) => s.includes(c)))
    return match ? match.estado : 'Soleado'
  }

  obtenerDiaSemana(fechaStr) {
    return DIAS_SEMANA[new Date(fechaStr + 'T00:00:00').getDay()]
  }

  async fetchWeather(lugar) {
    const url = `${this.baseUrl}?lat=${lugar.lat}&lon=${lugar.lon}&sections=current,daily&timezone=America/Santiago&language=en&key=${this.apiKey}`
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error('API Fallback.')
      const data = await response.json()

      const pronosticoSemanal = data.daily.data.slice(0, 7).map((d) => ({
        dia: this.obtenerDiaSemana(d.day),
        min: Math.round(d.all_day.temperature_min),
        max: Math.round(d.all_day.temperature_max),
        estado: this.traducirEstado(d.summary),
        humedad: d.all_day.humidity || 60,
        viento: Math.round((d.all_day.wind?.speed || 3) * 3.6),
        presion: Math.round(data.current.pressure || 1013),
        sensacion: Math.round(d.all_day.temperature_max - 1),
        uv: Math.round(d.all_day.uv_index || 0),
      }))

      return {
        ...lugar,
        tempActual: Math.round(data.current.temperature),
        estadoActual: this.traducirEstado(data.current.summary),
        pronosticoSemanal,
      }
    } catch {
      return this.generarRespaldo(lugar)
    }
  }

  // Datos estimados según la latitud cuando la API no responde
  generarRespaldo(lugar) {
    const lat = parseFloat(lugar.lat)
    const esNorte = lat > -26
    const esSurExtremo = lat < -45

    const dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
    const pronosticoSemanal = dias.map((dia, i) => {
      let max = 17 + (i % 3)
      let min = 8 + (i % 2)
      let uv = 4
      if (esNorte) {
        max = 25 + (i % 2)
        min = 15
        uv = 11
      }
      if (esSurExtremo) {
        max = 4 + (i % 2)
        min = -3
        uv = 0
      }

      return {
        dia,
        min,
        max,
        estado: esSurExtremo ? 'Nieve' : i % 3 === 0 ? 'Nublado' : 'Soleado',
        humedad: esSurExtremo ? 90 : 62,
        viento: esSurExtremo ? 50 : 14,
        presion: 1013,
        sensacion: max - 1,
        uv,
      }
    })

    return {
      ...lugar,
      tempActual: esSurExtremo ? 2 : esNorte ? 23 : 16,
      estadoActual: esSurExtremo ? 'Nieve' : 'Despejado',
      pronosticoSemanal,
    }
  }
}

export const clientWeatherService = new WeatherService()
