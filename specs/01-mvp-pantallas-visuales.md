# SPEC 01 — MVP visual de Arcade Vault

> **Estado:** Implementado
> **Depende de:** Ninguno
> **Fecha:** 2026-12-25
> **Objetivo:** Implementar en Next.js, como réplica fiel y solo visual, las cinco pantallas de `refereneces/templates/`.

## Por qué existe este spec

La plantilla es un prototipo de una sola página con React por CDN, navegación por hash y variables globales. Hay que trasladarla al App Router sin cambiar su aspecto.

Los estilos (`app/globals.css`) y las fuentes, el fondo y los metadatos (`app/layout.tsx`) ya están portados. Falta portar las pantallas.

## Alcance

**Dentro:**

- Cinco pantallas con rutas en español:

| Ruta | Pantalla | Plantilla |
| --- | --- | --- |
| `/` | Biblioteca | `biblioteca.jsx` |
| `/juegos/[id]` | Detalle del juego | `detalle.jsx` |
| `/juegos/[id]/jugar` | Reproductor | `reproductor.jsx` |
| `/auth` | Iniciar sesión / crear cuenta | `auth.jsx` |
| `/salon` | Salón de la Fama | `salon.jsx` |

- Barra de navegación, panel móvil y pie de página compartidos (`nav.jsx`, `app.jsx`).
- Datos falsos de 8 juegos, categorías y puntuaciones (`data.jsx`).
- Interacciones de la plantilla: búsqueda, filtros por categoría, inclinación de las tarjetas, pestañas y menú móvil.
- Simulación completa del reproductor: puntuación que sube sola, nivel, PAUSA, FIN y modal de fin de juego.
- Sesión falsa en memoria: nombre en la barra, fila "tu mejor marca" en el salón y cierre de sesión.
- Página 404 con estilo arcade.

**Fuera de alcance (para futuros specs):**

- Implementar cualquier juego.
- Autenticación real, incluidos Google y GitHub.
- Persistencia de sesión o puntuaciones (`localStorage`, base de datos).
- API, backend o datos remotos.
- Créditos funcionales: el contador queda fijo en `CRÉDITOS · 03`.
- Validación de formularios más allá de la nativa del navegador.
- Rediseño o mejoras visuales sobre la plantilla.
- Framework de tests.

## Modelo de datos

Todo vive en `lib/games.ts`, con los mismos valores que `data.jsx`.

```ts
type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

type Game = {
  id: string; // "bloque-buster", "caida", …
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: string; // clase CSS: "cover-bricks", …
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string; // "12.4K"
};

type ScoreRow = { rank: number; name: string; score: number; date: string };
```

`lib/games.ts` exporta `GAMES`, `CATS` (incluye `"TODOS"`), `seededScores(seed, count)` y los tipos. `PLAYERS` es interno.

La sesión es un estado de React en `components/session-provider.tsx`:

```ts
type User = { name: string } | null;
```

Convenciones:

- Las puntuaciones se formatean con `toLocaleString("es-ES")`.
- `seededScores` es determinista. Usa las mismas semillas que la plantilla: `id.length * 17 + 3` en el detalle y `id.length * 23 + 7` en el salón.
- Guardar una puntuación solo muestra el aviso. No se almacena nada.

## Plan de implementación

Antes de escribir código, leer en `node_modules/next/dist/docs/app/` las guías de rutas dinámicas, `generateStaticParams`, `usePathname`, `not-found` y Cache Components.

1. Crear `lib/games.ts` con tipos, datos y `seededScores`. Comprobar con el type-check.
2. Crear `components/session-provider.tsx` con `user`, `login` y `signOut`, y montarlo en `app/layout.tsx`.
3. Crear `components/nav.tsx` (barra y panel móvil) y `components/footer.tsx`. Montarlos en el layout, con `Nav` dentro de `<Suspense>` y el contenido en `<main className="av-main">`.
4. Crear `components/game-card.tsx` y `components/library.tsx`, y reemplazar la página inicial de Next en `app/page.tsx`.
5. Crear `app/juegos/[id]/page.tsx` con `generateStaticParams` para los 8 juegos. Un `id` desconocido llama a `notFound()`.
6. Crear `components/game-player.tsx` y `app/juegos/[id]/jugar/page.tsx`, con la HUD, la pantalla CRT y el botón SALIR.
7. Añadir a `components/game-player.tsx` la simulación: intervalo de puntuación, nivel, pausa, modal de fin, guardar y reiniciar.
8. Crear `components/auth-form.tsx` y `app/auth/page.tsx`.
9. Crear `components/hall-of-fame.tsx` y `app/salon/page.tsx`.
10. Crear `app/not-found.tsx` usando `/frontend-design`, con las clases existentes y un enlace "Volver al Vault".

## Criterios de aceptación

**Generales**

- [ ] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] Recorrer las cinco pantallas no produce errores ni avisos de hidratación en la consola.
- [ ] Cada pantalla coincide en textos, disposición y colores con `Arcade Vault.html` a 1280 px y a 375 px de ancho.
- [ ] Cada ruta se puede abrir directamente por URL y el botón atrás del navegador funciona.

**Navegación**

- [ ] "Biblioteca" aparece activa en `/` y en `/juegos/*`, y "Salón de la Fama" en `/salon`.
- [ ] En móvil, el botón `≡` abre el panel, y pulsar un enlace o el fondo lo cierra.

**Biblioteca y detalle**

- [ ] `/` muestra 8 tarjetas.
- [ ] Buscar "ser" deja solo SERPENTINA.
- [ ] El filtro SHOOTER muestra solo INVASORES y ROCAS.
- [ ] Una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] Pulsar una tarjeta o JUGAR abre `/juegos/[id]`.
- [ ] El detalle muestra los datos del juego y 10 puntuaciones.
- [ ] "JUGAR AHORA" abre el reproductor y "VOLVER AL VAULT" abre `/`.

**Reproductor**

- [ ] La puntuación sube sola.
- [ ] PAUSA la detiene y muestra "EN PAUSA", y REANUDAR continúa.
- [ ] FIN abre el modal con la puntuación final y la detiene.
- [ ] "GUARDAR PUNTUACIÓN" muestra "PUNTUACIÓN GUARDADA_".
- [ ] "JUGAR DE NUEVO" reinicia puntuación, vidas, nivel y modal.
- [ ] SALIR y volver a entrar empieza una partida desde cero.

**Sesión y salón**

- [ ] Entrar con usuario `px_kai` vuelve a `/` y la barra muestra `PX_KAI`.
- [ ] Entrar con el usuario vacío muestra `PLAYER1`.
- [ ] "CREAR CUENTA" añade el campo de correo.
- [ ] "JUGAR COMO INVITADO" vuelve a `/` sin sesión.
- [ ] El salón muestra podio y 12 filas, y cambiar de pestaña cambia los datos.
- [ ] La fila "TU MEJOR MARCA" aparece solo con sesión iniciada.
- [ ] Pulsar el nombre en la barra cierra la sesión.
- [ ] Recargar la página elimina la sesión, y `localStorage` no contiene `av_user` ni `av_scores`.

**404**

- [ ] `/juegos/no-existe` y `/juegos/no-existe/jugar` muestran la página 404 arcade.

## Decisiones

- **Sí:** rutas reales en español. Dan URLs compartibles y coinciden con el idioma de la interfaz.
- **No:** navegación por estado o hash como la plantilla. Habría que rehacerla después.
- **Sí:** simulación completa del reproductor. Permite ver la pausa y el modal sin ningún juego.
- **Sí:** sesión solo en memoria. El MVP es visual.
- **No:** `localStorage`. La persistencia se definirá con los datos reales.
- **Sí:** réplica fiel reutilizando las clases de `app/globals.css`.
- **No:** reescribir los estilos como utilidades de Tailwind. Ya están portados.
- **Sí:** `components/` y `lib/` en la raíz, y `app/` solo para rutas.
- **Sí:** 404 propia. La plantilla deja la pantalla en blanco con un `id` inválido.
- **Sí:** usar `next/link` en la navegación, sin cambiar el aspecto.
- **Sí:** conservar la búsqueda y el filtro al volver atrás. Es el comportamiento por defecto con `cacheComponents`.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `cacheComponents` mantiene las rutas ocultas con `<Activity>` y la partida conserva su estado al volver. | Reiniciar la partida al salir del reproductor y limpiar el intervalo en el efecto. |
| `usePathname` suspende en rutas con un `id` desconocido y rompe el build. | `Nav` va dentro de `<Suspense>`. |
| `params` de un `id` no generado exige un límite de `<Suspense>`. | Seguir la guía de rutas dinámicas y verificar con `npm run build`. |
| La regla de lint de hooks rechaza el efecto que sube el nivel en la plantilla. | Calcular el nivel sin un `setState` dentro de un efecto. |
| Un `<Link>` con clase `btn` se ve distinto a un `<button>`. | Comparar con la plantilla y ajustar solo esa clase. |

## Lo que **no** está en este spec

- Juegos.
- Autenticación real.
- Persistencia.
- Backend o API.
- Rediseño visual.

Cada uno, si llega, va en su propio spec.
