export const precioTexto = (s) =>
  s.precio === null || s.precio === undefined ? '' : `$${s.precio}${s.por_hora ? '/h' : ''}`

export const experienciaTexto = (n) =>
  n === null || n === undefined ? '' : n === 0 ? 'Recién empieza' : `${n} ${n === 1 ? 'año' : 'años'} de experiencia`

export const quienTexto = (s) => s.nombre

// Dónde trabaja: ciudad y, si lo puso, sector o barrio
export const ubicacionTexto = (s) => `${s.ciudad}${s.sector ? ' · ' + s.sector : ''}`

// Búsqueda en Google Maps de esa ubicación
export const enlaceMapa = (s) =>
  'https://www.google.com/maps/search/?api=1&query=' + (s.latitud != null && s.longitud != null
    ? `${s.latitud},${s.longitud}`
    : encodeURIComponent(`${s.sector ?? ''} ${s.ciudad} Ecuador`.trim()))
const COLORES_RAMA = [
  '#4E79A7', '#F28E2B', '#E15759', '#76B7B2', '#59A14F', '#EDC948',
  '#B07AA1', '#FF9DA7', '#9C755F', '#BAB0AC', '#86BCB6', '#D37295'
]
export const colorRama = (categoriaId) =>
  COLORES_RAMA[(((Number(categoriaId) || 1) - 1) % COLORES_RAMA.length + COLORES_RAMA.length) % COLORES_RAMA.length]