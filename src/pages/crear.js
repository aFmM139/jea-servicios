// Publicar una tarjeta nueva o editar una existente (crear.html?id=...)
import { el } from '../components/dom.js'
import { montarPanel } from '../components/Panel.js'
import { formularioServicio } from '../components/FormularioServicio.js'
import { listarCategorias, obtenerServicio, guardarServicio } from '../services/servicios.js'

const panel = await montarPanel('crear.html', 'Publicar servicio')
if (panel) iniciar(panel)

async function iniciar({ usuario, main }) {
  const id = new URLSearchParams(location.search).get('id')
  const mensaje = el('p', { class: 'font-semibold text-red-700', attrs: { role: 'alert' } })
  main.append(
    el('section', { class: 'bg-primario text-white rounded-3xl p-8' },
      el('h2', { class: 'font-titulo font-bold text-2xl', textContent: id ? 'Editar tarjeta' : 'Publicar nuevo servicio' }),
      el('p', { class: 'text-blue-100', textContent: id ? 'Cambia lo que necesites y guarda.' : 'Llena los datos de tu tarjeta. Aparecerá en el inicio si la dejas visible.' })),
    mensaje)

  let categorias, servicio
  try {
    categorias = await listarCategorias()
    servicio = id ? await obtenerServicio(id) : null
  } catch (error) {
    mensaje.textContent = 'No se pudo cargar: ' + error.message
    return
  }
  if (id && (!servicio || servicio.user_id !== usuario.id)) {
    mensaje.textContent = 'No encontramos esa tarjeta entre las tuyas.'
    return
  }

  const formulario = formularioServicio({
    categorias,
    textoBoton: id ? 'Guardar cambios' : 'Publicar tarjeta',
    async alGuardar(datos) {
      await guardarServicio(datos, id)
      if (id) return location.assign('./perfil.html')
      // Tarjeta nueva: el formulario queda limpio para la siguiente
      formulario.reiniciar()
      formulario.avisar(datos.publicado
        ? '✅ Tarjeta publicada. Ya aparece en el inicio; la ves también en "Mis tarjetas".'
        : '✅ Tarjeta guardada, pero oculta. Puedes mostrarla desde "Mis tarjetas".', true)
      formulario.form.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  })
  if (servicio) formulario.llenar(servicio)
  main.append(formulario.form)
}