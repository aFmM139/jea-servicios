import { supabase } from '../lib/supabase.js'

const COLUMNAS = '*, categorias(nombre)'

function revisar({ data, error }) {
  if (error) throw error
  return data
}

export const listarCategorias = async () =>
  revisar(await supabase.from('categorias').select('id, nombre').order('nombre'))

export async function listarPublicados({ categoriaId, limite = 12 } = {}) {
  let consulta = supabase.from('servicios').select(COLUMNAS)
    .eq('publicado', true).order('created_at', { ascending: false }).limit(limite)
  if (categoriaId) consulta = consulta.eq('categoria_id', categoriaId)
  return revisar(await consulta)
}

export const listarMios = async (userId) =>
  revisar(await supabase.from('servicios').select(COLUMNAS)
    .eq('user_id', userId).order('created_at', { ascending: false }))

// Una tarjeta publicada (la base de datos solo entrega las visibles o las del propio usuario)
export const obtenerServicio = async (id) =>
  revisar(await supabase.from('servicios').select(COLUMNAS).eq('id', id).maybeSingle())

export async function guardarServicio(datos, id = null) {
  const tabla = supabase.from('servicios')
  const { error } = id ? await tabla.update(datos).eq('id', id) : await tabla.insert(datos)
  if (error) throw error
}

export async function cambiarPublicado(id, publicado) {
  const { error } = await supabase.from('servicios').update({ publicado }).eq('id', id)
  if (error) throw error
}

// Ecuador: el celular 09... pasa a 5939... para WhatsApp
export function enlaceContacto(servicio) {
  const numero = servicio.telefono.replace(/\D/g, '')
  if (!servicio.tiene_whatsapp) return { href: `tel:${numero}`, texto: 'Llamar' }
  return { href: `https://wa.me/${numero.replace(/^0/, '593')}`, texto: 'Escribir por WhatsApp' }
}

// Convierte los errores de la base de datos en mensajes que se entienden
export function mensajeError(error) {
  const m = error?.message ?? ''
  if (error?.aviso) return m   // mensaje nuestro, ya listo para mostrar
  if (m.includes('servicios_telefono_formato')) return 'El teléfono debe tener 9 o 10 números.'
  if (m.includes('servicios_consentimiento')) return 'Marca la autorización de contacto para publicar la tarjeta.'
  if (m.includes('row-level security') || m.includes('permission denied')) return 'No tienes permiso para este cambio. Entra de nuevo.'
  if (m.includes('Failed to fetch')) return 'No hay conexión. Revisa tu internet e inténtalo otra vez.'
  return 'No se pudo completar: ' + m
}