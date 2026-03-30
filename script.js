/**
 * ====================================================================
 * REFERENCIAS A ELEMENTOS DEL DOM
 * Se obtienen una sola vez al cargar el script para mejorar el
 * rendimiento y evitar búsquedas repetidas en el documento.
 * ====================================================================
 */
var form          = document.getElementById('registroForm');
var campoNombre   = document.getElementById('nombre');
var campoApellido = document.getElementById('apellido');
var campoDNI      = document.getElementById('dni');
var campoSexo     = document.getElementById('sexo');
var campoMail     = document.getElementById('mail');
var btnCancelar   = document.getElementById('btnCancelar');
var btnEnviar     = document.getElementById('btnEnviar');

/**
 * Panel de respuesta del servidor.
 * Elemento HTML donde se mostrará el mensaje que devuelve el backend
 * tras cada envío, tanto en caso de éxito como de error.
 */
var panelRespuesta = document.getElementById('panelRespuesta');

/**
 * URL del endpoint del backend.
 * Apunta al servicio Express que corre localmente en el puerto 3000.
 * Cambiar según el entorno (desarrollo, staging, producción).
 */
var API_URL = 'http://localhost:3000/api/submit';

/* ===================================================================
 * FUNCIONES DE VALIDACIÓN
 * Cada función tiene una responsabilidad única (principio SRP).
 * Retornan true si la validación pasa, false si falla.
 * En caso de fallo, muestran un alert y enfocan el campo problemático.
 * =================================================================== */

/**
 * validarCamposVacios
 * -------------------------------------------------------------------
 * Recorre un array de objetos { campo, etiqueta } y verifica que
 * ninguno tenga el valor vacío o sea la opción placeholder del select.
 *
 * @param {Array<{campo: HTMLElement, etiqueta: string}>} campos
 *   Lista de referencias a los elementos del formulario junto con
 *   el nombre legible para mostrar en el mensaje de error.
 * @returns {boolean} true si todos tienen valor, false si alguno está vacío.
 */
function validarCamposVacios(campos) {
  for (var i = 0; i < campos.length; i++) {
    var item = campos[i];
    /* trim() elimina espacios en blanco al inicio y al final */
    if (item.campo.value.trim() === '') {
      alert('El campo "' + item.etiqueta + '" es obligatorio.');
      /* Enfocar el campo que falló para mejorar la UX */
      item.campo.focus();
      return false;
    }
  }
  return true;
}

/**
 * validarDNI
 * -------------------------------------------------------------------
 * Verifica que el valor del campo DNI contenga únicamente dígitos
 * (0-9). No permite espacios, guiones ni letras.
 *
 * La expresión regular /^\d+$/ significa:
 *   ^    → inicio de la cadena
 *   \d+  → uno o más dígitos
 *   $    → fin de la cadena
 *
 * @returns {boolean} true si el DNI es válido, false en caso contrario.
 */
function validarDNI() {
  var valor = campoDNI.value.trim();
  var regexSoloNumeros = /^\d+$/;

  if (!regexSoloNumeros.test(valor)) {
    alert('El campo "DNI" debe contener solo números.');
    campoDNI.focus();
    return false;
  }
  return true;
}

/**
 * validarEmail
 * -------------------------------------------------------------------
 * Verifica que el mail ingresado tenga un formato válido usando una
 * expresión regular estándar RFC 5322 simplificada.
 *
 * La regex comprueba:
 *   - Una parte local con letras, números y caracteres permitidos
 *   - El símbolo @
 *   - Un dominio con al menos un punto y extensión de 2+ caracteres
 *
 * @returns {boolean} true si el email tiene formato válido.
 */
function validarEmail() {
  var valor = campoMail.value.trim();
  /* Expresión regular para validar formato de email */
  var regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (!regexEmail.test(valor)) {
    alert('El campo "Mail" no tiene un formato válido (ej: usuario@dominio.com).');
    campoMail.focus();
    return false;
  }
  return true;
}

/**
 * ejecutarValidaciones
 * -------------------------------------------------------------------
 * Orquesta todas las validaciones en el orden correcto.
 * Primero verifica campos vacíos y luego formatos específicos.
 * Se detiene en la primera validación que falle (fail-fast).
 *
 * @returns {boolean} true si todas las validaciones pasan.
 */
function ejecutarValidaciones() {
  /* Lista de campos obligatorios con su etiqueta para mensajes de error */
  var camposObligatorios = [
    { campo: campoNombre,   etiqueta: 'Nombre'   },
    { campo: campoApellido, etiqueta: 'Apellido' },
    { campo: campoDNI,      etiqueta: 'DNI'      },
    { campo: campoSexo,     etiqueta: 'Sexo'     },
    { campo: campoMail,     etiqueta: 'Mail'     }
  ];

  /* 1. Validar que ningún campo esté vacío */
  if (!validarCamposVacios(camposObligatorios)) {
    return false;
  }

  /* 2. Validar que el DNI sea numérico */
  if (!validarDNI()) {
    return false;
  }

  /* 3. Validar formato de email */
  if (!validarEmail()) {
    return false;
  }

  return true;
}

/* ===================================================================
 * FUNCIÓN DE RESPUESTA DEL SERVIDOR
 * =================================================================== */

/**
 * mostrarRespuesta
 * -------------------------------------------------------------------
 * Muestra en el panel HTML el mensaje devuelto por el servidor.
 * Aplica una clase CSS según el tipo ('exito' o 'error') para
 * diferenciar visualmente ambos casos.
 *
 * Si el panel no existe en el DOM (por algún motivo), cae a un alert
 * como fallback para no silenciar el mensaje al usuario.
 *
 * @param {string} mensaje - Texto a mostrar proveniente del backend.
 * @param {'exito'|'error'} tipo - Tipo de mensaje para el estilo visual.
 */
function mostrarRespuesta(mensaje, tipo) {
  if (!panelRespuesta) {
    /* Fallback: si el elemento no existe en el DOM se usa alert */
    alert(mensaje);
    return;
  }

  /* Actualizar el texto y las clases CSS del panel */
  panelRespuesta.textContent = mensaje;
  panelRespuesta.className = 'panel-respuesta panel-respuesta--' + tipo;

  /* Hacer visible el panel (por defecto está oculto con display:none) */
  panelRespuesta.style.display = 'block';
}

/* ===================================================================
 * FUNCIÓN DE LIMPIEZA DEL FORMULARIO
 * =================================================================== */

/**
 * limpiarFormulario
 * -------------------------------------------------------------------
 * Restablece todos los campos del formulario a su estado inicial.
 * Usa el método nativo reset() del elemento <form> para mayor
 * compatibilidad cross-browser, que devuelve cada campo a su
 * valor por defecto definido en el HTML.
 * Luego enfoca el primer campo para facilitar un nuevo ingreso.
 */
function limpiarFormulario() {
  /* reset() es compatible con todos los navegadores modernos */
  form.reset();
  /* Enfocar el primer campo tras limpiar */
  campoNombre.focus();
}

/* ===================================================================
 * FUNCIÓN DE ENVÍO CON FETCH
 * =================================================================== */

/**
 * enviarFormulario
 * -------------------------------------------------------------------
 * Recopila los valores del formulario, los empaqueta como JSON y
 * los envía al servidor mediante fetch() con método POST.
 *
 * Flujo:
 *   1. Ejecutar todas las validaciones; si alguna falla, abortar.
 *   2. Construir el objeto de datos a partir de los valores de los campos.
 *   3. Deshabilitar el botón Enviar para evitar envíos dobles.
 *   4. Llamar a fetch() con los headers y body correctos.
 *   5. Procesar la respuesta del servidor.
 *   6. Capturar cualquier excepción de red o lógica en el bloque catch.
 *   7. Rehabilitar el botón Enviar en el bloque finally.
 *
 * Se usa async/await (compatible con Chrome 55+, Firefox 52+,
 * Safari 10.1+, Edge 15+) para legibilidad del código asíncrono.
 */
async function enviarFormulario() {
  /* Paso 1: Validar antes de continuar */
  if (!ejecutarValidaciones()) {
    return; /* Abortar si hay errores de validación */
  }

  /* Paso 2: Construir el objeto con los datos del formulario.
     Se usa trim() para eliminar espacios accidentales */
  var datosFormulario = {
    nombre:   campoNombre.value.trim(),
    apellido: campoApellido.value.trim(),
    dni:      campoDNI.value.trim(),
    sexo:     campoSexo.value,
    mail:     campoMail.value.trim()
  };

  /* Paso 3: Deshabilitar el botón para prevenir envíos duplicados */
  btnEnviar.disabled = true;

  try {
    /* Paso 4: Realizar la petición POST con fetch()
       - method: 'POST' define el verbo HTTP
       - headers: indica al servidor que el body es JSON
       - body: serializa el objeto a cadena JSON */
    var respuesta = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datosFormulario)
    });

    /* Paso 5: Verificar si el servidor devolvió un código de éxito (2xx).
       fetch() no lanza excepción por códigos de error HTTP (4xx, 5xx),
       por eso es necesario verificar respuesta.ok manualmente. */
    /* Paso 5: Parsear siempre la respuesta como JSON para obtener el
       campo "mensaje" que devuelve el backend en todos los casos.      */
    var datos = await respuesta.json();
    var mensajeServidor = (datos && datos.mensaje) ? datos.mensaje : 'Respuesta no reconocida';

    if (respuesta.ok) {
      /* Respuesta exitosa: mostrar el mensaje del servidor en el panel
         y limpiar el formulario para un nuevo ingreso.                 */
      mostrarRespuesta(mensajeServidor, 'exito');
      limpiarFormulario();
    } else {
      /* El servidor respondió con un código de error HTTP (4xx / 5xx):
         mostrar el mensaje de error que envió el backend.              */
      mostrarRespuesta(mensajeServidor, 'error');
    }

  } catch (excepcion) {
    /* Paso 6: Capturar errores de red (sin conexión, CORS, timeout, etc.)
       o cualquier excepción de JavaScript durante el proceso.          */
    mostrarRespuesta('No se pudo enviar el formulario. Error: ' + excepcion.message, 'error');

  } finally {
    /* Paso 7: Rehabilitar el botón siempre, tanto en éxito como en error */
    btnEnviar.disabled = false;
  }
}

/* ===================================================================
 * EVENT LISTENERS
 * Se registran después de que las funciones están definidas para
 * garantizar que estén disponibles cuando se dispare el evento.
 * =================================================================== */

/**
 * Listener del botón Cancelar
 * -------------------------------------------------------------------
 * Al hacer clic, invoca limpiarFormulario() para restablecer
 * todos los campos a su estado vacío inicial.
 */
btnCancelar.addEventListener('click', function () {
  limpiarFormulario();
});

/**
 * Listener del botón Enviar
 * -------------------------------------------------------------------
 * Al hacer clic, invoca enviarFormulario() que orquesta la
 * validación y el posterior envío de datos vía fetch().
 */
btnEnviar.addEventListener('click', function () {
  enviarFormulario();
});

/**
 * Prevenir el submit nativo del formulario
 * -------------------------------------------------------------------
 * Por seguridad se cancela el evento submit del <form> para evitar
 * que un Enter en un campo provoque una recarga de página no deseada.
 * El envío real siempre se gestiona mediante enviarFormulario().
 */
form.addEventListener('submit', function (evento) {
  evento.preventDefault();
});

/* ===================================================================
 * FILTROS DE ENTRADA EN TIEMPO REAL
 * Escuchan el evento 'input' de cada campo y eliminan al instante
 * los caracteres no permitidos mientras el usuario escribe.
 * Se usa selectionStart/selectionEnd para conservar la posición
 * del cursor después de reemplazar el valor.
 * =================================================================== */

/**
 * filtrarSoloLetras
 * -------------------------------------------------------------------
 * Elimina del campo cualquier carácter que no sea una letra del
 * alfabeto (incluye letras acentuadas, ñ, ü y diéresis comunes del
 * español) ni un espacio.
 *
 * La regex [^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ ] con el modificador 'g' encuentra
 * todos los caracteres no permitidos y los reemplaza con cadena vacía.
 *
 * @param {Event} evento - Evento 'input' disparado por el campo.
 */
function filtrarSoloLetras(evento) {
  var campo = evento.target;
  /* Guardar la posición del cursor antes de modificar el valor */
  var posicion = campo.selectionStart;
  var valorOriginal = campo.value;
  /* Eliminar todo lo que no sea letra o espacio */
  var valorFiltrado = valorOriginal.replace(/[^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ ]/g, '');

  if (valorFiltrado !== valorOriginal) {
    campo.value = valorFiltrado;
    /* Ajustar el cursor: retroceder tantos caracteres como se eliminaron
       antes de la posición actual para que no salte al final */
    var eliminados = valorOriginal.length - valorFiltrado.length;
    campo.setSelectionRange(posicion - eliminados, posicion - eliminados);
  }
}

/**
 * filtrarSoloNumeros
 * -------------------------------------------------------------------
 * Elimina del campo cualquier carácter que no sea un dígito (0-9).
 * No permite letras, espacios, guiones, puntos ni ningún otro símbolo.
 *
 * @param {Event} evento - Evento 'input' disparado por el campo.
 */
function filtrarSoloNumeros(evento) {
  var campo = evento.target;
  /* Guardar la posición del cursor antes de modificar el valor */
  var posicion = campo.selectionStart;
  var valorOriginal = campo.value;
  /* Eliminar todo lo que no sea dígito */
  var valorFiltrado = valorOriginal.replace(/\D/g, '');

  if (valorFiltrado !== valorOriginal) {
    campo.value = valorFiltrado;
    var eliminados = valorOriginal.length - valorFiltrado.length;
    campo.setSelectionRange(posicion - eliminados, posicion - eliminados);
  }
}

/* Registrar los filtros en los campos correspondientes */
campoNombre.addEventListener('input', filtrarSoloLetras);
campoApellido.addEventListener('input', filtrarSoloLetras);
campoDNI.addEventListener('input', filtrarSoloNumeros);
