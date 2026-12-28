import { supabase } from '../lib/supabase.js'

export async function idsFavoritos() {
  const { data, error } = await supabase.from('favoritos').select('servicio_id')
  if (error) throw error
  return data.map((f) => f.servicio_id)
}

export async function agregarFavorito(servicioId) {
  const { error } = await supabase.from('favoritos').insert({ servicio_id: servicioId })
  if (error && error.code !== '23505') throw error   // 23505: ya estaba guardada
}

export async function quitarFavorito(servicioId) {
  const { error } = await supabase.from('favoritos').delete().eq('servicio_id', servicioId)
  if (error) throw error
}

// Las tarjetas guardadas que sigan visibles, la más reciente primero
export async function listarFavoritos() {
  const { data, error } = await supabase.from('favoritos')
    .select('created_at, servicios(*, categorias(nombre))')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map((f) => f.servicios).filter(Boolean)
}