import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { el } from './dom.js'

const CENTRO_ECUADOR = [-1.6, -78.4]
const ATRIBUCION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
const BASE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

// Dos decimales y medio de precisión (~110 m): se ve la zona, no la puerta de la casa
export const redondear = (n) => Math.round(n * 1000) / 1000

const pin = (color) =>
  L.divIcon({
    className: 'pin-rama',
    html: el('span', { attrs: { style: `--rama:${color}` } }),
    iconSize: [28, 28],
    iconAnchor: [14, 34]
  })

// Crea el mapa cuando el contenedor ya tiene tamaño (aunque el formulario aún no esté en la página)
function mapaCuandoEsteVisible(contenedor, crear) {
  let mapa = null
  new ResizeObserver(() => {
    if (!contenedor.clientWidth) return
    if (!mapa) mapa = crear()
    else mapa.invalidateSize()
  }).observe(contenedor)
}

function nuevoMapa(contenedor, opciones) {
  const mapa = L.map(contenedor, { zoomControl: true, ...opciones })
  L.tileLayer(BASE, { maxZoom: 19, attribution: ATRIBUCION }).addTo(mapa)
  return mapa
}

// Selector para el formulario: tocar el mapa o arrastrar el pin; también "Usar mi ubicación"
export function selectorUbicacion({ color = '#103198' } = {}) {
  let mapa = null
  let marcador = null
  let valor = null
  let colorActual = color

  const contenedor = el('div', { class: 'h-72 w-full rounded-xl border border-borde overflow-hidden bg-fondo', attrs: { role: 'application', 'aria-label': 'Mapa para marcar tu ubicación' } })
  const estado = el('p', { class: 'text-xs text-suave font-normal min-h-4', attrs: { 'aria-live': 'polite' } })
  const botonGps = el('button', { type: 'button', class: 'rounded border border-primario text-primario px-3 py-1 text-xs font-semibold', textContent: '📍 Usar mi ubicación' })
  const botonQuitar = el('button', { type: 'button', class: 'rounded border border-borde px-3 py-1 text-xs font-semibold', textContent: 'Quitar pin' })

  function mostrarEstado() {
    estado.textContent = valor
      ? `Ubicación marcada (${valor.lat.toFixed(3)}, ${valor.lng.toFixed(3)}). Puedes arrastrar el pin.`
      : 'Toca el mapa para marcar tu zona de trabajo. No hace falta tu casa exacta.'
    botonQuitar.hidden = !valor
  }

  function ponerPin(lat, lng, { centrar = false } = {}) {
    valor = { lat: redondear(lat), lng: redondear(lng) }
    if (mapa) {
      if (!marcador) {
        marcador = L.marker([valor.lat, valor.lng], { draggable: true, icon: pin(colorActual), keyboard: false }).addTo(mapa)
        marcador.on('dragend', () => { const p = marcador.getLatLng(); ponerPin(p.lat, p.lng) })
      } else marcador.setLatLng([valor.lat, valor.lng])
      if (centrar) mapa.setView([valor.lat, valor.lng], 16)
    }
    mostrarEstado()
  }

  function quitarPin() {
    valor = null
    if (marcador) { marcador.remove(); marcador = null }
    if (mapa) mapa.setView(CENTRO_ECUADOR, 6)
    mostrarEstado()
  }

  mapaCuandoEsteVisible(contenedor, () => {
    mapa = nuevoMapa(contenedor, { center: CENTRO_ECUADOR, zoom: 6 })
    mapa.on('click', (e) => ponerPin(e.latlng.lat, e.latlng.lng))
    if (valor) ponerPin(valor.lat, valor.lng, { centrar: true })
    return mapa
  })

  botonGps.addEventListener('click', () => {
    if (!navigator.geolocation) { estado.textContent = 'Tu navegador no permite obtener la ubicación. Toca el mapa.'; return }
    estado.textContent = 'Buscando tu ubicación…'
    navigator.geolocation.getCurrentPosition(
      (pos) => ponerPin(pos.coords.latitude, pos.coords.longitude, { centrar: true }),
      () => { estado.textContent = 'No pudimos obtener tu ubicación. Dale permiso al navegador o toca el mapa.' },
      { enableHighAccuracy: true, timeout: 15000 }
    )
  })
  botonQuitar.addEventListener('click', quitarPin)
  mostrarEstado()

  return {
    nodo: el('div', { class: 'space-y-2' }, el('div', { class: 'flex flex-wrap gap-2' }, botonGps, botonQuitar), contenedor, estado),
    valor: () => valor,
    poner: (lat, lng) => ponerPin(lat, lng, { centrar: true }),
    quitar: quitarPin,
    pintar(nuevoColor) {
      colorActual = nuevoColor
      if (marcador) marcador.setIcon(pin(nuevoColor))
    }
  }
}

// Mapa de solo lectura para el detalle de una tarjeta
export function mostrarMapa(contenedor, { lat, lng, color = '#103198' }) {
  mapaCuandoEsteVisible(contenedor, () => {
    const mapa = nuevoMapa(contenedor, { center: [lat, lng], zoom: 15, scrollWheelZoom: false })
    L.marker([lat, lng], { icon: pin(color), keyboard: false, interactive: false }).addTo(mapa)
    return mapa
  })
}