import { el } from './dom.js'
import { precioTexto, experienciaTexto, quienTexto, ubicacionTexto, enlaceMapa, colorRama } from './formato.js'
import { enlaceContacto } from '../services/servicios.js'

export function enlaceDeContacto(s) {
  const { href, texto } = enlaceContacto(s)
  const externo = href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}
  return el('a', { href, textContent: texto, class: 'text-sm font-semibold text-primario', ...externo })
}

// Una tarjeta de servicio. `pie` reemplaza la zona de abajo (por defecto, el contacto)
// y `corazon` es el botón de favoritos.
export function tarjetaServicio(s, { pie, corazon, indice = 0 } = {}) {
  const titulo = s.titulo ?? s.categorias?.nombre ?? 'Servicio'
  const experiencia = experienciaTexto(s.anios_experiencia)
  return el('article', {
      class: 'tarjeta rama bg-white border border-borde rounded-2xl p-6 flex flex-col gap-3',
      attrs: { style: `--rama:${colorRama(s.categoria_id)};animation-delay:${Math.min(indice, 8) * 50}ms` }
    },
    el('div', { class: 'flex justify-between gap-3' },
      el('div', {},
        el('h3', { class: 'font-titulo font-semibold text-lg' },
          el('a', { href: `./detalle.html?id=${s.id}`, class: 'hover:underline', textContent: titulo })),
        el('p', { class: 'text-xs text-suave', textContent: quienTexto(s) }),
        el('p', { class: 'text-xs font-semibold text-texto mt-1' },
          el('a', {
            href: enlaceMapa(s), target: '_blank', rel: 'noopener', class: 'hover:underline',
            title: 'Ver en el mapa', attrs: { 'aria-label': `Ver en el mapa: ${ubicacionTexto(s)}` }
          }, el('span', { textContent: '📍 ', attrs: { 'aria-hidden': 'true' } }), ubicacionTexto(s)))),
      el('div', { class: 'flex items-start gap-2' },
        el('span', { class: 'font-semibold text-primario', textContent: precioTexto(s) }), corazon)),
    el('p', { class: 'text-sm text-suave flex-1', textContent: s.descripcion ?? '' }),
    experiencia && el('p', { class: 'text-xs font-semibold text-suave', textContent: experiencia }),
    el('p', {}, el('span', {
      class: 'chip-rama rounded-full bg-fondo text-primario px-3 py-1 text-xs font-semibold',
      textContent: s.categorias?.nombre ?? '' })),
    el('div', { class: 'border-t border-borde pt-3 flex flex-wrap items-center justify-between gap-2' },
      pie ?? enlaceDeContacto(s)))
}