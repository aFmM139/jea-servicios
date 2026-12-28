import { el } from './dom.js'
import { mensajeError } from '../services/servicios.js'
import { selectorUbicacion } from './MapaUbicacion.js'
import { colorRama } from './formato.js'

const MODALIDADES = ['Presencial', 'Remoto', 'Presencial y remoto']

const CAMPOS = [
  { nombre: 'titulo', etiqueta: 'Título del servicio', requerido: true, max: 80 },
  { nombre: 'categoria_id', etiqueta: 'Categoría', tipo: 'select', requerido: true },
  { nombre: 'nombre', etiqueta: 'Tu nombre', requerido: true, max: 80 },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', requerido: true, atributos: { pattern: '[0-9 ]{9,13}', title: '9 o 10 números' } },
  { nombre: 'ciudad', etiqueta: 'Ciudad', requerido: true, max: 60 },
  { nombre: 'sector', etiqueta: 'Sector o barrio (opcional)' },
  { nombre: 'anios_experiencia', etiqueta: 'Años de experiencia (opcional)', tipo: 'number', atributos: { min: 0, max: 80, step: 1 } },
  { nombre: 'modalidad', etiqueta: 'Modalidad', tipo: 'select', opciones: MODALIDADES },
  { nombre: 'precio', etiqueta: 'Precio en USD (opcional)', tipo: 'number', atributos: { min: 0, step: 0.01 } },
  { nombre: 'por_hora', etiqueta: 'El precio es por hora', tipo: 'checkbox' },
  { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', ancho: 2, max: 1000 },
  { nombre: 'tiene_whatsapp', etiqueta: 'Tengo WhatsApp', tipo: 'checkbox', marcado: true },
  { nombre: 'publicado', etiqueta: 'Visible para todos, incluido mi teléfono', tipo: 'checkbox', marcado: true },
  { nombre: 'acepta_contacto', etiqueta: 'Autorizo que mi nombre y teléfono se muestren y que me contacten por mis servicios', tipo: 'checkbox', requerido: true, ancho: 2 }
]
const NUMEROS = ['categoria_id', 'anios_experiencia', 'precio']

// Formulario para crear o editar una tarjeta.
// alGuardar(datos) debe guardar y lanzar un error si falla.
export function formularioServicio({ categorias, textoBoton = 'Guardar tarjeta', alGuardar }) {
  const controles = {}
  const aviso = el('p', { class: 'sm:col-span-2 font-semibold min-h-6', attrs: { role: 'alert' } })

  const campos = CAMPOS.map((c) => {
    let control
    if (c.tipo === 'select') {
      const opciones = c.nombre === 'categoria_id'
        ? [el('option', { value: '', textContent: 'Elige una categoría' }), ...categorias.map((x) => el('option', { value: x.id, textContent: x.nombre }))]
        : c.opciones.map((o) => el('option', { value: o, textContent: o }))
      control = el('select', { class: 'campo' }, opciones)
    } else if (c.tipo === 'textarea') {
      control = el('textarea', { rows: 3, class: 'campo' })
    } else if (c.tipo === 'checkbox') {
      control = el('input', { type: 'checkbox', defaultChecked: Boolean(c.marcado) })   // defaultChecked: reiniciar lo respeta
    } else {
      control = el('input', { type: c.tipo ?? 'text', class: 'campo' })
    }
    control.name = c.nombre
    if (c.requerido) control.required = true
    if (c.max) control.maxLength = c.max
    for (const [k, v] of Object.entries(c.atributos ?? {})) control.setAttribute(k, v)
    controles[c.nombre] = control

    const ancho = c.ancho === 2 ? 'sm:col-span-2' : ''
    return c.tipo === 'checkbox'
      ? el('label', { class: `${ancho} flex items-start gap-2 py-2` }, control, el('span', { textContent: c.etiqueta }))
      : el('label', { class: ancho }, c.etiqueta, control)
  })

  // Ubicación en el mapa: va justo después del sector
  const ubicacion = selectorUbicacion()
  const bloqueUbicacion = el('div', { class: 'sm:col-span-2 space-y-2' },
    el('span', { textContent: 'Ubicación en el mapa' }), ubicacion.nodo)
  campos.splice(CAMPOS.findIndex((c) => c.nombre === 'sector') + 1, 0, bloqueUbicacion)
  controles.categoria_id.addEventListener('change', () => ubicacion.pintar(colorRama(controles.categoria_id.value)))

  const boton = el('button', { class: 'rounded bg-primario text-white px-6 py-2', textContent: textoBoton })
  const form = el('form', {
    class: 'bg-white border border-borde rounded-2xl p-6 grid sm:grid-cols-2 gap-4 text-sm font-semibold'
  }, campos, aviso, el('div', { class: 'sm:col-span-2' }, boton))

  function avisar(texto, bueno = false) {
    aviso.textContent = texto
    aviso.className = `sm:col-span-2 font-semibold min-h-6 ${bueno ? 'text-green-800' : 'text-red-700'}`
  }

  function leerDatos() {
    const datos = {}
    for (const c of CAMPOS) {
      const control = controles[c.nombre]
      if (c.tipo === 'checkbox') datos[c.nombre] = control.checked
      else {
        const v = control.value.trim()
        datos[c.nombre] = v === '' ? null : NUMEROS.includes(c.nombre) ? Number(v) : v
      }
    }
    datos.telefono = datos.telefono?.replace(/\D/g, '') ?? null   // la base exige 9 o 10 números
    const punto = ubicacion.valor()
    if (!punto) throw Object.assign(new Error('Marca tu ubicación en el mapa: toca el mapa o usa "Usar mi ubicación".'), { aviso: true })
    datos.latitud = punto.lat
    datos.longitud = punto.lng
    return datos
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    avisar('')
    boton.disabled = true
    try {
      await alGuardar(leerDatos())
    } catch (error) {
      avisar(mensajeError(error))
    } finally {
      boton.disabled = false
    }
  })

  return {
    form,
    avisar,
    reiniciar() { form.reset(); ubicacion.quitar(); ubicacion.pintar(colorRama(1)); avisar('') },
    llenar(servicio) {
      for (const c of CAMPOS) {
        const control = controles[c.nombre]
        if (c.tipo === 'checkbox') control.checked = Boolean(servicio[c.nombre])
        else control.value = servicio[c.nombre] ?? ''
      }
      ubicacion.pintar(colorRama(servicio.categoria_id))
      if (servicio.latitud != null && servicio.longitud != null) ubicacion.poner(servicio.latitud, servicio.longitud)
    }
  }
}