# SPEC 03 — Acerca de y formulario de contacto

> **Estado:** Implementado
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-25
> **Objetivo:** Implementar en `/acerca`, como réplica fiel de `refereneces/templates/home-about/about.jsx`, la pantalla "Acerca de" con un formulario de contacto que envía un correo real con Resend.

## Por qué existe este spec

SPEC 02 dejó la pestaña "Acerca de" enlazada a `/acerca`, que hoy muestra la 404. Este spec crea esa pantalla. En la plantilla el envío es simulado; aquí es real, y por eso necesita estados de envío y de error que la plantilla no tiene.

## Alcance

**Dentro:**

- Ruta `/acerca` con las secciones de `about.jsx`, con los mismos textos, iconos y orden:
  1. "ACERCA DE ARCADE VAULT" con la misión y las tres tarjetas destacadas.
  2. Separador de píxeles.
  3. "CONTÁCTANOS" con las tres indicaciones y el formulario (nombre, correo y mensaje).
- Terminal de éxito y botón "ENVIAR OTRO MENSAJE", como en la plantilla.
- Sacudida del formulario si hay un campo vacío.
- Aparición de las secciones al hacer scroll.
- Estilos del bloque "ABOUT PAGE" de `home-about/styles.css`, copiados a `app/globals.css`.
- Envío del mensaje con Resend mediante una Server Action: un único correo al equipo.
- Estado "enviando" y terminal de error con "REINTENTAR".
- Protección básica: campo oculto para bots, validación en el servidor y longitudes máximas.
- Quitar `prefetch={false}` de los dos enlaces "Acerca de" de `components/nav.tsx`.

**Fuera de alcance (para futuros specs):**

- Correo de confirmación al visitante.
- Dominio propio verificado en Resend.
- Límite de envíos por IP y CAPTCHA.
- Plantilla HTML del correo.
- Guardar los mensajes en una base de datos.
- Los estilos del gamepad de `home-about/styles.css`.
- Framework de tests.

## Modelo de datos

No se guarda nada. Los tipos viven en `lib/contact.ts`:

```ts
type ContactInput = {
  name: string;
  email: string;
  msg: string;
  website: string; // campo oculto para bots; debe llegar vacío
};

type ContactResult = { ok: true } | { ok: false };
```

`lib/contact.ts` exporta los tipos y las longitudes máximas, que usan el formulario (`maxLength`) y el servidor:

| Campo | Máximo |
| --- | --- |
| `name` | 50 |
| `email` | 254 |
| `msg` | 2000 |

Variables de entorno, solo en el servidor:

| Variable | Contenido |
| --- | --- |
| `RESEND_API_KEY` | Clave de API de Resend |
| `CONTACT_TO_EMAIL` | Correo que recibe los mensajes |

El correo que se envía:

| Parte | Valor |
| --- | --- |
| `from` | `Arcade Vault <onboarding@resend.dev>` |
| `to` | `CONTACT_TO_EMAIL` |
| `replyTo` | El correo del visitante |
| `subject` | `Contacto Arcade Vault — {name}`, sin saltos de línea |
| `text` | Nombre, correo y mensaje, en texto plano |

## Plan de implementación

**Requisito previo (lo hace el usuario):** crear una cuenta en Resend y una clave de API, y ponerla en `.env.local` junto con `CONTACT_TO_EMAIL`. Mientras no haya dominio verificado, `CONTACT_TO_EMAIL` tiene que ser el correo de esa cuenta.

Antes de escribir código, leer en `node_modules/next/dist/docs/app/` las guías de Server Actions, variables de entorno y Cache Components, y la documentación de Resend para Next.js.

1. Copiar a `app/globals.css` el bloque "ABOUT PAGE" de `home-about/styles.css`, con sus keyframes y media queries. No tocar las reglas existentes.
2. Crear `components/about.tsx` con las tres secciones, los iconos SVG, el formulario controlado, la sacudida y la terminal de éxito (envío todavía simulado). Crear `app/acerca/page.tsx` que lo renderice, usando `/frontend-design`.
3. Añadir la aparición al hacer scroll con `IntersectionObserver`, limitado a los `.reveal` de la propia pantalla y desconectado en la limpieza, igual que en `components/home.tsx`.
4. Quitar `prefetch={false}` de los enlaces "Acerca de" en `components/nav.tsx`.
5. Instalar `resend`, crear `.env.example` con las dos variables sin valor y añadir `!.env.example` a `.gitignore`.
6. Crear `lib/contact.ts` y `app/acerca/actions.ts`. La acción:
   - Si `website` llega con contenido, devuelve `{ ok: true }` sin enviar.
   - Recorta los campos y comprueba que no estén vacíos, el formato del correo y las longitudes. Si algo falla, devuelve `{ ok: false }`.
   - Envía el correo. Si faltan variables, Resend devuelve `error` o se lanza una excepción, registra la causa en el servidor y devuelve `{ ok: false }`.
7. Conectar el formulario a la acción:
   - Añadir el campo oculto `website`, fuera de la vista, sin foco por teclado y con `autoComplete="off"`.
   - Mientras envía, el botón queda deshabilitado y muestra "ENVIANDO…".
   - Con `{ ok: true }`, mostrar la terminal de éxito.
   - Con `{ ok: false }` o si la llamada falla, mostrar la terminal de error: mismo marco en rojo, `./send_message --to=team`, `[ERROR] NO SE PUDO TRANSMITIR EL MENSAJE. INTÉNTALO DE NUEVO.` y el botón "REINTENTAR", que vuelve al formulario con lo escrito.

## Criterios de aceptación

- [ ] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores, también sin `.env.local`.
- [ ] `http://localhost:3000/acerca` se abre directamente y muestra las tres secciones.
- [ ] La pantalla coincide en textos, disposición y colores con la de `home-about/arcade-vault-standalone.html` a 1280 px y a 375 px de ancho.
- [ ] El separador y el contacto aparecen al hacer scroll, también al salir de `/acerca` y volver.
- [ ] "Acerca de" aparece activo en `/acerca`.
- [ ] Enviar con un campo vacío o solo espacios sacude el formulario y no envía nada.
- [ ] Un correo con formato inválido no se envía.
- [ ] Un envío válido muestra "ENVIANDO…" y después la terminal de éxito con el nombre en mayúsculas.
- [ ] El mensaje llega a `CONTACT_TO_EMAIL` con nombre, correo y texto, y "Responder" apunta al visitante.
- [ ] "ENVIAR OTRO MENSAJE" deja el formulario vacío.
- [ ] Con una `RESEND_API_KEY` inválida aparece la terminal de error, y "REINTENTAR" conserva lo escrito.
- [ ] Rellenar el campo oculto muestra éxito y no llega ningún correo.
- [ ] La clave de Resend no aparece en el código enviado al navegador ni en el repositorio.
- [ ] No hay errores ni avisos de hidratación en la consola del navegador.

## Decisiones

- **Sí:** remitente `onboarding@resend.dev`. Todavía no hay dominio verificado.
- **Sí:** destinatario en variable de entorno, para cambiarlo sin tocar código.
- **No:** confirmación al visitante. Requiere dominio y permitiría mandar correo a terceros.
- **Sí:** Server Action en lugar de una ruta de API. Solo la usa este formulario.
- **Sí:** correo en texto plano. No hay que escapar HTML escrito por el visitante.
- **Sí:** terminal de error en rojo, conservando lo escrito.
- **No:** aviso bajo el botón.
- **Sí:** campo oculto, validación y límites de longitud.
- **No:** límite por IP. En memoria no es fiable en serverless.
- **Sí:** réplica fiel reutilizando las clases de la plantilla. Lo único nuevo son el estado "enviando" y la terminal de error.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `CONTACT_TO_EMAIL` distinto del correo de la cuenta de Resend: todos los envíos fallan. | Documentarlo en `.env.example` y registrar el error de Resend en el servidor. |
| Un bot que llame a la acción directamente evita el campo oculto y gasta la cuota. | Riesgo aceptado; el límite de envíos irá en otro spec. |
| `cacheComponents` conserva el estado de `/acerca` al salir y volver a ejecutar los efectos. | El formulario conserva lo escrito; el observador se desconecta y se vuelve a crear. |
| Los estilos nuevos alteran pantallas existentes. | Copiar solo el bloque "ABOUT PAGE" y revisar las demás pantallas. |
