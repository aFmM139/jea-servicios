import { el } from './dom.js'
import { requerirSesion, cerrarSesion } from '../services/auth.js'

const ENLACES = [
  ['perfil.html', 'Mis tarjetas'],
  ['crear.html', 'Publicar servicio'],
  ['favoritos.html', 'Favoritos'],
  ['index.html', 'Explorar servicios']
]

// Estructura de las páginas privadas: menú lateral + barra + zona de contenido.
// Devuelve { usuario, main }, o null si no hay sesión (ya redirigió a entrar).
export async function montarPanel(activo, titulo) {
  const usuario = await requerirSesion()
  if (!usuario) return null

  const main = el('main', { class: 'p-6 md:p-8 max-w-5xl space-y-8' })
  const menu = el('aside', { class: 'md:w-64 shrink-0 bg-oscuro text-white p-6' },
    el('p', { class: 'font-titulo font-bold text-lg', textContent: 'Talento Joven' }),
    el('p', { class: 'text-xs text-blue-200 mb-6', textContent: 'Portal de servicios' }),
    el('nav', { class: 'flex flex-wrap md:block gap-2 md:space-y-2' },
      ENLACES.map(([href, texto]) => el('a', {
        href: `./${href}`, textContent: texto,
        class: `block rounded px-4 py-2 text-sm font-semibold ${href === activo ? 'bg-primario' : 'hover:bg-primario/50'}`,
        attrs: href === activo ? { 'aria-current': 'page' } : {}
      }))))

  const barra = el('header', { class: 'bg-primario text-white h-20 px-6 flex items-center justify-between gap-4' },
    el('h1', { class: 'font-titulo font-semibold text-lg', textContent: titulo }),
    el('div', { class: 'flex items-center gap-3 min-w-0' },
      el('span', { class: 'hidden sm:block truncate text-sm', textContent: usuario.email }),
      el('button', {
        type: 'button', textContent: 'Salir',
        class: 'rounded border border-white/30 bg-oscuro px-4 py-2 text-sm font-semibold',
        onclick: async () => {
          try { await cerrarSesion() } finally { location.assign('./index.html') }
        }
      })))

  document.getElementById('panel').replaceChildren(
    el('div', { class: 'md:flex min-h-screen' }, menu, el('div', { class: 'flex-1' }, barra, main)))
  return { usuario, main }
}