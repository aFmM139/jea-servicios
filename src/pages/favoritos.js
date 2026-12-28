import { el } from '../components/dom.js'
import { montarPanel } from '../components/Panel.js'
import { tarjetaServicio } from '../components/TarjetaServicio.js'
import { botonFavorito } from '../components/BotonFavorito.js'
import { listarFavoritos } from '../services/favoritos.js'

const panel = await montarPanel('favoritos.html', 'Favoritos')
if (panel) iniciar(panel)

async function iniciar({ usuario, main }) {
  const resumen = el('p', { class: 'text-blue-100', textContent: 'Cargando...' })
  const vacio = el('p', { class: 'text-suave', hidden: true },
    'Todavía no guardaste ninguna tarjeta. Toca el ♡ en un servicio para verlo aquí. ',
    el('a', { href: './index.html#servicios', class: 'font-semibold text-primario', textContent: 'Explorar servicios' }))
  const lista = el('section', { class: 'grid lg:grid-cols-2 gap-6' })
  main.append(
    el('section', { class: 'bg-primario text-white rounded-3xl p-8' },
      el('h2', { class: 'font-titulo font-bold text-2xl', textContent: 'Tus favoritos' }), resumen),
    vacio, lista)

  const actualizar = () => {
    const n = lista.children.length
    resumen.textContent = n ? `Tarjetas guardadas: ${n}.` : 'No tienes tarjetas guardadas.'
    vacio.hidden = n > 0
  }

  let data
  try {
    data = await listarFavoritos()
  } catch (error) {
    resumen.textContent = 'No se pudieron cargar: ' + error.message
    return
  }

  lista.replaceChildren(...data.map((s, i) => {
    const tarjeta = tarjetaServicio(s, {
      indice: i,
      corazon: botonFavorito(s.id, {
        usuario, activo: true,
        alCambiar: (marcado) => { if (!marcado) { tarjeta.remove(); actualizar() } }   // al quitarla, desaparece
      })
    })
    return tarjeta
  }))
  actualizar()
}