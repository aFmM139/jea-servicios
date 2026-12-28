export const $ = (selector, raiz = document) => raiz.querySelector(selector)

// Crea un elemento: el('a', { href, class: 'x', attrs: { 'aria-label': 'y' } }, hijo1, hijo2)
// Siempre usa textContent (nunca innerHTML), así el texto de los usuarios no puede inyectar código.
export function el(etiqueta, props = {}, ...hijos) {
  const { class: clase, attrs, ...resto } = props
  const nodo = document.createElement(etiqueta)
  if (clase) nodo.className = clase
  Object.assign(nodo, resto)
  for (const [k, v] of Object.entries(attrs ?? {})) nodo.setAttribute(k, v)
  for (const h of hijos.flat()) if (h !== null && h !== undefined && h !== false && h !== '') nodo.append(h)
  return nodo
}