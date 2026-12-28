import { registrar, iniciarSesion, usuarioActual } from '../services/auth.js'

const form = document.querySelector('#form-auth')
const mensaje = document.querySelector('#mensaje')
const botones = form.querySelectorAll('button')
const irAlPerfil = () => location.assign('./perfil.html')

const errores = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_not_confirmed: 'Confirma tu correo antes de entrar.',
  user_already_exists: 'Ese correo ya tiene cuenta. Inicia sesión.',
  weak_password: 'Usa una contraseña más segura.'
}

if (await usuarioActual()) irAlPerfil()

form.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  const crear = evento.submitter?.value === 'crear'
  const { email, password } = Object.fromEntries(new FormData(form))
  botones.forEach((b) => (b.disabled = true))
  mensaje.textContent = 'Un momento...'

  try {
    const accion = crear ? registrar : iniciarSesion
    const data = await accion(email.trim(), password)
    if (data.session) return irAlPerfil()
    mensaje.textContent = 'Revisa tu correo para confirmar la cuenta.'
  } catch (error) {
    mensaje.textContent = errores[error.code] ?? 'No se pudo completar: ' + error.message
  } finally {
    botones.forEach((b) => (b.disabled = false))
  }
})