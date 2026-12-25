# SPEC 02 — Home de Arcade Vault

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-25
> **Objetivo:** Implementar en `/juegos`, como réplica fiel y solo visual, el Home de `refereneces/templates/home-about/`, con la pestaña "Acerca de" visible pero sin implementar.

## Por qué existe este spec

La plantilla `home-about/` añade una portada (`home.jsx`) y una pantalla "Acerca de" (`about.jsx`) al prototipo. Este spec porta solo la portada, sobre las pantallas ya implementadas en SPEC 01.

## Alcance

**Dentro:**

- Ruta `/juegos` con todas las secciones de `home.jsx`, con los mismos textos, datos falsos y orden:
  1. Hero con siluetas flotantes, "EXPLORAR JUEGOS" y "CREAR CUENTA".
  2. "¿POR QUÉ ARCADE VAULT?": cuatro tarjetas con su icono.
  3. "JUEGOS DISPONIBLES AHORA": los 6 primeros juegos de `GAMES` y "VER TODOS LOS JUEGOS".
  4. Franja de estadísticas.
  5. "ACTIVIDAD EN VIVO": últimas puntuaciones y top de jugadores.
  6. "PRECIOS": plan único y preguntas frecuentes.
  7. CTA final.
- Aparición de las secciones al hacer scroll.
- Estilos de la portada, actividad y precios, copiados de `home-about/styles.css` a `app/globals.css`.
- Barra y panel móvil como en `home-about/nav.jsx`: enlaces "Inicio" y "Acerca de".

**Destinos de los botones y enlaces:**

| Elemento | Destino |
| --- | --- |
| Logo e "Inicio" | `/juegos` |
| "Biblioteca" | `/` |
| "Acerca de" | `/acerca` (no existe: muestra la 404) |
| EXPLORAR JUEGOS, VER TODOS LOS JUEGOS, INSERTAR MONEDA | `/` |
| CREAR CUENTA, EMPEZAR GRATIS | `/auth` |
| VER SALÓN | `/salon` |
| Tarjeta de juego | `/juegos/[id]` |

**Fuera de alcance (para futuros specs):**

- La pantalla "Acerca de" (`about.jsx`), su formulario de contacto y sus estilos.
- Los estilos del gamepad de `home-about/styles.css`.
- Mover la Biblioteca: sigue en `/`, igual que los "Volver al Vault" y la redirección tras iniciar sesión.
- Actividad, ranking o estadísticas reales.
- Framework de tests.

## Modelo de datos

No hay estructuras nuevas compartidas. Las tarjetas usan `GAMES` de `lib/games.ts`.

Los datos fijos de la portada (características, estadísticas, últimas puntuaciones y top) son constantes dentro de `components/home.tsx`, con los mismos valores que `home.jsx`. No se derivan de `seededScores`.

## Plan de implementación

Antes de escribir código, leer en `node_modules/next/dist/docs/app/` las guías de Cache Components y de conservación de estado entre navegaciones.

1. Copiar a `app/globals.css` los bloques "HOME PAGE", "ACTIVITY" y "PRICING" de `home-about/styles.css`, con sus keyframes y media queries. No tocar las reglas existentes. Comprobar que las pantallas actuales no cambian.
2. Crear `components/home.tsx` con las siete secciones, sus iconos SVG y `next/link` en los destinos de la tabla. Crear `app/juegos/page.tsx` que lo renderice.
3. Añadir a `components/home.tsx` la aparición al hacer scroll con `IntersectionObserver`, limitado a los elementos `.reveal` del propio Home y desconectado en la limpieza del efecto.
4. Actualizar `components/nav.tsx` (barra y panel móvil): logo a `/juegos`, enlaces "Inicio" y "Acerca de", y estado activo de "Inicio" solo en `/juegos`.

## Criterios de aceptación

- [ ] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] `http://localhost:3000/juegos` se abre directamente y muestra las siete secciones.
- [ ] La portada coincide en textos, disposición y colores con `home-about/arcade-vault-standalone.html` a 1280 px y a 375 px de ancho.
- [ ] Al hacer scroll, cada sección aparece, y sigue funcionando al salir de `/juegos` y volver.
- [ ] La sección de juegos muestra 6 tarjetas, y pulsar una abre su `/juegos/[id]`.
- [ ] Cada botón y enlace lleva al destino de la tabla.
- [ ] La barra y el panel móvil muestran Inicio, Biblioteca, Salón de la Fama y Acerca de.
- [ ] "Inicio" está activo solo en `/juegos`; "Biblioteca" en `/` y `/juegos/[id]*`.
- [ ] `/acerca` muestra la 404 arcade.
- [ ] `/`, `/juegos/[id]`, `/juegos/[id]/jugar`, `/auth` y `/salon` se ven igual que antes, salvo la barra.
- [ ] No hay errores ni avisos de hidratación en la consola.

## Decisiones

- **Sí:** Home en `/juegos`. Decisión del usuario.
- **No:** mover la Biblioteca o redirigir `/`. No se pidió.
- **Sí:** "Acerca de" enlaza a `/acerca` sin crear la página, y cae en la 404 existente.
- **No:** página "Próximamente" ni pestaña deshabilitada.
- **Sí:** réplica fiel de todas las secciones, reutilizando las clases de la plantilla.
- **Sí:** usar `/frontend-design` al construir la interfaz, sin apartarse de la plantilla.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `cacheComponents` oculta las rutas con `<Activity>` y vuelve a ejecutar los efectos; el observador podría mezclar elementos o dejar secciones invisibles. | Observar solo dentro del contenedor del Home y desconectar en la limpieza. |
| Los estilos nuevos alteran pantallas existentes por nombres de clase repetidos. | Copiar solo los tres bloques y revisar las cinco pantallas. |
| La barra con cuatro enlaces no cabe en anchos intermedios. | Comparar con la plantilla entre 768 px y 1100 px. |
