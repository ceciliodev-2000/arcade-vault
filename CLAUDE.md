# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault is a platform for playing games online and competing for the highest score. The README is written in Spanish.

The code is still the unmodified Create Next App starter (`app/layout.tsx`, `app/page.tsx`): no games, scoring, data layer or auth exist yet.

## Workflow: Spec Driven Design

The project follows Spec Driven Design through the `/spec` and `/spec-impl` skills from [Klerith/fernando-skills](https://github.com/Klerith/fernando-skills): write the spec first, then implement from it. If those skills are not available, they are installed with:

```bash
npx skills@latest add Klerith/fernando-skills
```

## Commands

```bash
npm run dev      # dev server at http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint CLI (`next lint` no longer exists in Next 16)
npx next typegen && npx tsc --noEmit   # type-check
```

Run `next typegen` before `tsc`: global route types such as `LayoutProps<"/">` are generated, not imported.

No test framework is configured.

## Screenshots

Toda captura del MCP de Playwright va en `screenshots/`: pasa siempre `filename` con ese prefijo (p. ej. `screenshots/juegos-1280.jpeg`), porque un nombre sin carpeta se guarda en la raíz del proyecto. Git conserva la carpeta e ignora su contenido.

## Architecture

Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS v4. The `@/*` import alias resolves to the repository root (there is no `src/`).

Settings in `next.config.ts` that change how code has to be written:

## Architecture

Usa siempre /frontend-design para diseñar interfaces de usuario.

- `cacheComponents` + `partialPrefetching`: data fetching is dynamic by default, caching is opt-in with `"use cache"` (`cacheLife`, `cacheTag`), and routes are partially prerendered, so uncached or request-time data needs a `<Suspense>` boundary. The `runtime` segment config is not supported. Client navigation keeps previous routes mounted but hidden with React `<Activity>`: component state survives leaving a page and effects are cleaned up and re-run, so game loops, timers and input listeners must handle that.
- Tailwind runs as a Turbopack loader (`@tailwindcss/turbopack`), not through PostCSS; there is no `postcss.config` and no `tailwind.config`. Theme tokens are defined in `app/globals.css` with `@theme inline`.

The docs for the installed Next.js version are in `node_modules/next/dist/docs/app/`.
