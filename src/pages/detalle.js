import { $ } from '../components/dom.js'
import { montarEncabezado } from '../components/Encabezado.js'
import { botonFavorito } from '../components/BotonFavorito.js'
import { precioTexto, experienciaTexto, quienTexto, ubicacionTexto, enlaceMapa, colorRama } from '../components/formato.js'
import { mostrarMapa } from '../components/MapaUbicacion.js'
import { obtenerServicio, enlaceContacto } from '../services/servicios.js'
import { idsFavoritos } from '../services/favoritos.js'

const usuario = await montarEncabezado($('#encabezado'))
const id = new URLSearchParams(location.search).get('id')
const esUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function mostrar() {
  if (!id || !esUuid.test(id)) return ($('#estado').textContent = 'Este enlace no es válido.')
  try {
    const s = await obtenerServicio(id)
    if (!s) return ($('#estado').textContent = 'Este servicio no existe o ya no está disponible.')

    document.title = `${s.titulo ?? 'Servicio'} | Talento Joven`
    $('#categoria').textContent = s.categorias?.nombre ?? ''
    $('#titulo').textContent = s.titulo ?? s.categorias?.nombre ?? 'Servicio'
    $('#quien').textContent = quienTexto(s)
    $('#ubicacion').textContent = ubicacionTexto(s)
    $('#mapa').href = enlaceMapa(s)
    $('#contenido').style.setProperty('--rama', colorRama(s.categoria_id))
    $('#precio').textContent = precioTexto(s)
    $('#modalidad').textContent = s.modalidad
    $('#descripcion').textContent = s.descripcion ?? ''
    const experiencia = experienciaTexto(s.anios_experiencia)
    $('#experiencia').textContent = experiencia
    $('#experiencia').hidden = !experiencia
    $('#telefono').textContent = s.telefono
    if (s.tiene_whatsapp) {
      $('#llamar').href = `tel:${s.telefono.replace(/\D/g, '')}`
      $('#llamar').hidden = false
    }
    const { href, texto } = enlaceContacto(s)
    $('#contacto').href = href
    $('#contacto').textContent = texto

    const guardadas = usuario ? await idsFavoritos().catch(() => []) : []
    $('#corazon').replaceChildren(botonFavorito(s.id, { usuario, activo: guardadas.includes(s.id) }))

    if (s.latitud != null && s.longitud != null) {
      $('#mapa-detalle').hidden = false
      mostrarMapa($('#mapa-detalle'), { lat: s.latitud, lng: s.longitud, color: colorRama(s.categoria_id) })
    }
    $('#estado').textContent = s.publicado ? '' : 'Esta tarjeta está oculta: solo tú la ves.'
    $('#contenido').hidden = false
  } catch (error) {
    $('#estado').textContent = 'No se pudo cargar: ' + error.message
  }
}

await mostrar()