import { supabase } from '../lib/supabase.js'

function revisar({ data, error }) {
  if (error) throw error
  return data
}

export const registrar = async (email, password) =>
  revisar(await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: new URL('perfil.html', location.href).href }
  }))

export const iniciarSesion = async (email, password) =>
  revisar(await supabase.auth.signInWithPassword({ email, password }))

// scope local: cierra la sesión de este dispositivo, aunque no haya internet
export const cerrarSesion = async () => {
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) throw error
}

export const usuarioActual = async () => {
  const { data } = await supabase.auth.getSession()
  return data.session?.user ?? null
}

// Para las páginas privadas: si no hay sesión, manda a entrar
export async function requerirSesion() {
  const usuario = await usuarioActual()
  if (!usuario) location.replace('./auth.html')
  return usuario
}