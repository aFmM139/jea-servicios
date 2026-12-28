import { el } from './dom.js'
import { agregarFavorito, quitarFavorito } from '../services/favoritos.js'

// Corazón para guardar una tarjeta. Sin sesión, lleva a entrar.
export function botonFavorito(servicioId, { activo = false, usuario = null, alCambiar } = {}) {
  let marcado = activo
  const boton = el('button', { type: 'button', class: 'favorito text-2xl leading-none' })

  const pintar = () => {
    boton.textContent = marcado ? '♥' : '♡'
    boton.classList.toggle('text-red-600', marcado)
    boton.setAttribute('aria-pressed', String(marcado))
    boton.setAttribute('aria-label', marcado ? 'Quitar de favoritos' : 'Guardar en favoritos')
    boton.title = marcado ? 'Quitar de favoritos' : 'Guardar en favoritos'
  }

  boton.onclick = async () => {
    if (!usuario) return location.assign('./auth.html')
    boton.disabled = true
    try {
      if (marcado) await quitarFavorito(servicioId)
      else await agregarFavorito(servicioId)
      marcado = !marcado
      pintar()
      alCambiar?.(marcado)
    } catch {
      alert('No se pudo actualizar tus favoritos. Inténtalo otra vez.')
    } finally {
      boton.disabled = false
    }
  }

  pintar()
  return boton
}