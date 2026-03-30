import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';

/* =====================================================================
 * INTERFACES Y TIPOS
 * Definen la forma exacta de los datos que entran y salen del servicio.
 * El tipado fuerte permite detectar errores en tiempo de compilación.
 * ===================================================================== */

/**
 * FormularioBody
 * ---------------------------------------------------------------------
 * Representa la estructura esperada del JSON que envía el formulario
 * HTML. Todos los campos son string porque así llegan desde los inputs.
 */
interface FormularioBody {
  nombre:   string;
  apellido: string;
  dni:      string;
  sexo:     string;
  mail:     string;
}

/**
 * RespuestaAPI
 * ---------------------------------------------------------------------
 * Estructura estándar de todas las respuestas JSON del servicio,
 * tanto exitosas como de error. Garantiza consistencia en el contrato
 * con el frontend.
 */
interface RespuestaAPI {
  mensaje: string;
}

/* =====================================================================
 * CONSTANTES DE CONFIGURACIÓN
 * Centralizar la configuración facilita cambiarla sin tocar la lógica.
 * ===================================================================== */

/** Puerto en el que escuchará el servidor. */
const PUERTO: number = 3000;

/** Ruta base del endpoint de registro. */
const RUTA_SUBMIT = '/api/submit';

/* =====================================================================
 * FUNCIONES DE VALIDACIÓN
 * ===================================================================== */

/**
 * esCuerpoValido
 * ---------------------------------------------------------------------
 * Comprueba que el body recibido tenga todos los campos requeridos
 * y que ninguno sea una cadena vacía.
 *
 * @param body - Objeto con los datos recibidos en la petición.
 * @returns true si todos los campos están presentes y no vacíos.
 */
function esCuerpoValido(body: Partial<FormularioBody>): body is FormularioBody {
  const camposRequeridos: (keyof FormularioBody)[] = [
    'nombre', 'apellido', 'dni', 'sexo', 'mail',
  ];

  return camposRequeridos.every(
    (campo) => typeof body[campo] === 'string' && body[campo]!.trim() !== '',
  );
}

/* =====================================================================
 * CONTROLADORES (HANDLERS)
 * Cada controlador maneja un endpoint específico con su lógica propia.
 * ===================================================================== */

/**
 * manejarSubmit
 * ---------------------------------------------------------------------
 * Controlador POST para /api/submit.
 *
 * Flujo:
 *   1. Leer y validar el body JSON recibido.
 *   2. Si la validación falla → responder 400 con mensaje de error.
 *   3. Extraer el campo "nombre" del body válido.
 *   4. Construir y enviar la respuesta exitosa (200) con el nombre.
 *   5. Si ocurre cualquier excepción inesperada → pasar al middleware
 *      de errores con next(error).
 *
 * @param req  - Objeto Request de Express con el body tipado.
 * @param res  - Objeto Response de Express para enviar la respuesta.
 * @param next - Función next para delegar errores al middleware global.
 */
function manejarSubmit(
  req: Request<object, RespuestaAPI, Partial<FormularioBody>>,
  res: Response<RespuestaAPI>,
  next: NextFunction,
): void {
  try {
    const body = req.body;

    /* Paso 1-2: Validar que el body tenga todos los campos requeridos */
    if (!esCuerpoValido(body)) {
      const respuestaError: RespuestaAPI = { mensaje: 'Error procesando datos' };
      res.status(400).json(respuestaError);
      return;
    }

    /* Paso 3-4: Extraer nombre y construir la respuesta exitosa */
    const nombre: string = body.nombre.trim();
    const respuestaExitosa: RespuestaAPI = {
      mensaje: `Se recibió el nombre '${nombre}'`,
    };

    res.status(200).json(respuestaExitosa);

  } catch (error) {
    /* Paso 5: Delegar cualquier error inesperado al middleware global */
    next(error);
  }
}

/* =====================================================================
 * MIDDLEWARE DE MANEJO DE ERRORES
 * Express identifica los middlewares de error por tener 4 parámetros.
 * Debe registrarse DESPUÉS de todas las rutas.
 * ===================================================================== */

/**
 * middlewareError
 * ---------------------------------------------------------------------
 * Captura cualquier error que haya sido pasado con next(error) desde
 * los controladores o middlewares anteriores.
 *
 * Responde siempre con código HTTP 500 y el mensaje estándar de error
 * para no exponer detalles internos al cliente.
 *
 * @param _err  - El objeto Error recibido (prefijado con _ por no usarse directamente).
 * @param _req  - Request de Express (no utilizado en este middleware).
 * @param res   - Response de Express para enviar la respuesta de error.
 * @param _next - next (requerido por la firma de 4 parámetros de Express).
 */
function middlewareError(
  _err: Error,
  _req: Request,
  res: Response<RespuestaAPI>,
  _next: NextFunction,
): void {
  const respuestaError: RespuestaAPI = { mensaje: 'Error procesando datos' };
  res.status(500).json(respuestaError);
}

/* =====================================================================
 * CONFIGURACIÓN Y ARRANQUE DEL SERVIDOR
 * ===================================================================== */

/**
 * crearApp
 * ---------------------------------------------------------------------
 * Crea y configura la instancia de la aplicación Express aplicando
 * todos los middlewares y rutas necesarios.
 *
 * Se separa en una función propia para facilitar pruebas unitarias
 * sin necesidad de levantar el servidor en un puerto real.
 *
 * @returns La instancia de Application de Express ya configurada.
 */
function crearApp(): Application {
  const app: Application = express();

  /* ── Middleware: parseo de JSON ────────────────────────────────────────
     express.json() convierte el body de las peticiones con
     Content-Type: application/json en el objeto req.body.             */
  app.use(express.json());

  /* ── Middleware: CORS ─────────────────────────────────────────────────
     cors() agrega las cabeceras necesarias para que el navegador
     permita peticiones desde un origen diferente (el frontend HTML).
     En producción se debería restringir el origin a dominios específicos. */
  app.use(
    cors({
      origin: '*',          // Permite cualquier origen (solo para desarrollo)
      methods: ['POST'],    // Solo se expone el método POST
    }),
  );

  /* ── Rutas ────────────────────────────────────────────────────────────
     Registrar el controlador para el endpoint POST /api/submit.       */
  app.post(RUTA_SUBMIT, manejarSubmit);

  /* ── Middleware de errores ────────────────────────────────────────────
     Debe ir DESPUÉS de las rutas para capturar errores propagados
     con next(error) desde los controladores.                           */
  app.use(middlewareError);

  return app;
}

/**
 * iniciarServidor
 * ---------------------------------------------------------------------
 * Instancia la aplicación y la pone a escuchar en el puerto definido.
 * Muestra en consola la URL del endpoint disponible una vez levantado.
 */
function iniciarServidor(): void {
  const app = crearApp();

  app.listen(PUERTO, () => {
    console.log(`Servidor corriendo en http://localhost:${PUERTO}`);
    console.log(`Endpoint disponible: POST http://localhost:${PUERTO}${RUTA_SUBMIT}`);
  });
}

/* Punto de entrada: arrancar el servidor */
iniciarServidor();
