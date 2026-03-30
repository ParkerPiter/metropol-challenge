# Metropol Challenge

Formulario de registro con validación client-side (HTML/CSS/JS vanilla) y servicio backend en TypeScript + Express.

---

## Estructura del proyecto

```
metropol-challenge/
├── index.html       # Formulario frontend
├── styles.css       # Estilos del formulario
├── script.js        # Validaciones y lógica de envío
└── backend/
    ├── src/
    │   └── server.ts    # Servidor Express en TypeScript
    ├── package.json
    └── tsconfig.json
```

---

## Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior
- npm v9 o superior

---

## Levantar el backend

```bash
cd backend
npm install
npm run dev
```

El servidor queda disponible en `http://localhost:3000`.

**Endpoint expuesto:**

```
POST http://localhost:3000/api/submit
```

---

## Abrir el frontend

Abrir el archivo `index.html` directamente en el navegador o servirlo con cualquier servidor estático, por ejemplo:

```bash
# Desde la raíz del proyecto
npx serve .
```

---

## Scripts del backend

| Comando | Descripción |
|---|---|
| `npm run dev` | Ejecuta el servidor directamente con `ts-node` (desarrollo) |
| `npm run build` | Compila TypeScript a JavaScript en `/dist` |
| `npm start` | Ejecuta el servidor compilado desde `/dist` (producción) |
