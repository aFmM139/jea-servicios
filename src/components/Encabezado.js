import { el } from './dom.js'
import { usuarioActual, cerrarSesion } from '../services/auth.js'

// Barra superior de las páginas públicas. Devuelve el usuario (o null) para que la página lo reutilice.
export async function montarEncabezado(destino) {
  const usuario = await usuarioActual()
  const enlace = (href, texto, clase = '') => el('a', { href, textContent: texto, class: clase })

  const salir = el('button', {
    type: 'button', textContent: 'Salir', class: 'text-sm font-semibold',
    onclick: async () => {
      try { await cerrarSesion() } finally { location.assign('./index.html') }   // siempre vuelve a la principal
    }
  })

  destino.replaceChildren(el('header', { class: 'bg-white border-b border-borde' },
    el('div', { class: 'max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-3' },
      enlace('./index.html', 'Talento Joven', 'font-titulo font-bold text-lg text-primario whitespace-nowrap'),
      el('nav', { class: 'flex items-center gap-3 sm:gap-4 text-sm font-semibold' },
        enlace('./favoritos.html', 'Favoritos'),
        usuario ? enlace('./perfil.html', 'Mis tarjetas', 'hidden sm:block') : enlace('./auth.html', 'Entrar', 'hidden sm:block'),
        usuario && salir,
        enlace('./crear.html', 'Publicar', 'rounded bg-primario text-white px-3 sm:px-4 py-2 whitespace-nowrap')))))
  return usuario
}