// Mis tarjetas: solo las tarjetas de quien tiene la sesión iniciada
import { el } from '../components/dom.js'
import { montarPanel } from '../components/Panel.js'
import { tarjetaServicio } from '../components/TarjetaServicio.js'
import { listarMios, cambiarPublicado, mensajeError } from '../services/servicios.js'

const panel = await montarPanel('perfil.html', 'Mis tarjetas')
if (panel) iniciar(panel)

async function iniciar({ usuario, main }) {
  const resumen = el('p', { class: 'text-blue-100', textContent: 'Cargando...' })
  const mensaje = el('p', { class: 'font-semibold', attrs: { role: 'status' } })
  const lista = el('section', { class: 'grid lg:grid-cols-2 gap-6' })

  main.append(
    el('section', { class: 'bg-primario text-white rounded-3xl p-8 flex flex-wrap items-center justify-between gap-4' },
      el('div', {}, el('h2', { class: 'font-titulo font-bold text-2xl', textContent: 'Tus tarjetas de servicio' }), resumen),
      el('a', { href: './crear.html', textContent: 'Publicar nuevo servicio', class: 'rounded bg-acento text-[#241A00] px-6 py-3 font-semibold' })),
    mensaje, lista)

  async function cargar() {
    let data
    try {
      data = await listarMios(usuario.id)
    } catch (error) {
      mensaje.textContent = 'No se pudieron cargar: ' + error.message
      return
    }
    const visibles = data.filter((s) => s.publicado).length
    resumen.textContent = data.length
      ? `Tarjetas creadas: ${data.length}. Visibles: ${visibles}.`
      : 'Aún no tienes tarjetas. Publica la primera.'

    lista.replaceChildren(...data.map((s, i) => tarjetaServicio(s, { indice: i, pie: pieDe(s) })))
  }

  function pieDe(s) {
    const estado = el('span', {
      textContent: s.publicado ? 'Activo' : 'Oculto',
      class: `rounded-full px-3 py-1 text-xs font-semibold ${s.publicado ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900'}`
    })
    const alternar = el('button', {
      type: 'button', textContent: s.publicado ? 'Ocultar' : 'Mostrar',
      class: 'rounded border border-borde px-4 py-2 text-sm font-semibold',
      onclick: async (e) => {
        e.target.disabled = true
        mensaje.textContent = ''
        try {
          await cambiarPublicado(s.id, !s.publicado)
          await cargar()
        } catch (error) {
          e.target.disabled = false
          mensaje.textContent = mensajeError(error)
        }
      }
    })
    const editar = el('a', {
      href: `./crear.html?id=${s.id}`, textContent: 'Editar',
      class: 'rounded border border-borde px-4 py-2 text-sm font-semibold text-primario'
    })
    return [estado, el('div', { class: 'flex gap-2' }, alternar, editar)]
  }

  await cargar()
}