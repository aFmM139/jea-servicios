import { $, el } from '../components/dom.js'
import { montarEncabezado } from '../components/Encabezado.js'
import { tarjetaServicio } from '../components/TarjetaServicio.js'
import { botonFavorito } from '../components/BotonFavorito.js'
import { listarCategorias, listarPublicados } from '../services/servicios.js'
import { idsFavoritos } from '../services/favoritos.js'
import { colorRama } from '../components/formato.js'

const usuario = await montarEncabezado($('#encabezado'))
const favoritos = new Set(usuario ? await idsFavoritos().catch(() => []) : [])
let ultimaPeticion = 0

async function cargar(categoriaId) {
  const peticion = ++ultimaPeticion
  let data
  try {
    data = await listarPublicados({ categoriaId })
  } catch (error) {
    if (peticion === ultimaPeticion) $('#estado').textContent = 'No se pudo cargar: ' + error.message
    return
  }
  if (peticion !== ultimaPeticion) return
  $('#estado').textContent = data.length ? '' : 'Aún no hay servicios aquí. Publica el primero.'

  $('#tarjetas').replaceChildren(...data.map((s, i) => tarjetaServicio(s, {
    indice: i,
    corazon: botonFavorito(s.id, {
      usuario,
      activo: favoritos.has(s.id),
      alCambiar: (marcado) => (marcado ? favoritos.add(s.id) : favoritos.delete(s.id))
    })
  })))
}

function botonCategoria(nombre, id) {
  const b = el('button', {
    textContent: nombre,
    class: `${id ? 'chip-rama ' : ''}rounded-lg border border-borde bg-white px-4 py-2 font-semibold aria-pressed:bg-primario aria-pressed:text-white`,
    attrs: { 'aria-pressed': String(!id), ...(id ? { style: `--rama:${colorRama(id)}` } : {}) }
  })
  b.onclick = () => {
    document.querySelectorAll('#categorias button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)))
    cargar(id)
  }
  return b
}

const categorias = await listarCategorias().catch(() => [])
$('#categorias').append(botonCategoria('Todas'), ...categorias.map((c) => botonCategoria(c.nombre, c.id)))
await cargar()