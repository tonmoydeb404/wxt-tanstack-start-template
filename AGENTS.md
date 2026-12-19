# AGENTS.md

Notes for AI agents working in this repo: a pnpm + Turborepo monorepo with a WXT browser extension and a TanStack Start web app.

## Commands

All run from the repo root and are turbo-wrapped.

```bash
pnpm install            # also runs `wxt prepare` (generates apps/extension/.wxt)
pnpm dev                # extension + web
pnpm dev:web | dev:ext | dev:firefox
pnpm build | lint | typecheck | format
pnpm zip                # Chrome + Firefox store zips -> apps/extension/.output
pnpm sync-brand         # rewrite brand consumers from brand.json
pnpm sync-brand:check   # exit 1 on drift (CI enforces this)
pnpm release:tag <major|minor|patch|x.y.z> [--dry-run] [--no-push]
```

Single workspace: `pnpm turbo typecheck --filter=@workspace/web`.
Verify a change: `pnpm sync-brand:check && pnpm typecheck && pnpm lint && pnpm build`.

## Architecture

| Path | Package | Role |
| --- | --- | --- |
| `apps/extension` | `@workspace/extension` | WXT (Vite) extension, MV3, Chrome + Firefox. Flat layout: `entrypoints/`, `lib/`, `assets/`. |
| `apps/web` | `@workspace/web` | TanStack Start (SSR) on Vite 8. File routes in `src/routes/`. |
| `packages/ui` | `@workspace/ui` | Shared components. **Source-only** (no build step): apps import `.ts/.tsx` through `exports`. |
| `packages/{eslint,typescript}-config` | `@workspace/*` | Shared configs. |

All packages use the `@workspace/*` scope so the template needs no renaming.

## Non-obvious gotchas

- **Brand files are generated — never edit by hand.** `brand.json` is the single source of truth for app name, slug, identifier, version, URLs and copy. `pnpm sync-brand` rewrites `apps/extension/lib/brand.ts`, `apps/web/src/lib/brand.ts`, package.json versions and `<!-- @brand:key -->` regions in README. The generated `brand.ts` files are **committed** — `wxt.config.ts` imports `lib/brand`, so a fresh clone fails `pnpm install` (postinstall `wxt prepare`) without them. Drift is caught by CI's `sync-brand:check`; there is no pre-commit hook.
- **Version lives only in `brand.json`.** Don't hand-edit `version` in package.json files; use `pnpm release:tag`. WXT derives the manifest version from `apps/extension/package.json`, and browsers reject pre-release strings, so versions must be plain `x.y.z` (the scripts enforce this).
- **Pushing a `v*` tag releases.** `release-tag-sync.mjs` commits + tags + pushes; `release.yml` then zips Chrome/Firefox/sources and attaches them to a GitHub Release.
- **`routeTree.gen.ts` is generated** by TanStack Start (on `dev`/`build`) into `apps/web/src/`. It is committed and ignored by ESLint/Prettier. Don't edit it.
- **TanStack Start needs Vite >= 8** and `tanstackStart()` must come before `viteReact()` in `apps/web/vite.config.ts`. Path aliases use `resolve.tsconfigPaths` (`~/*` -> `src/*`).
- **Tailwind v4 content scanning**: each app imports `@workspace/ui/globals.css`, which adds `@source` for the UI package. New shared code outside `packages/ui/src` or the app needs another `@source`.
- **`VITE_WEB_URL`** (extension manifest host_permissions + web canonical/OG URLs) is declared in `turbo.json` `globalEnv` so cached builds stay correct. Add any new env var there too (the turbo ESLint rule warns otherwise).
- **pnpm 11 blocks dependency build scripts** unless listed in `pnpm-workspace.yaml` `allowBuilds` (currently `esbuild`, `sharp`).
- **Firefox**: `wxt.config.ts` injects `browser_specific_settings.gecko` (id from `brand.extension.geckoId`, MV3, data-collection key required by AMO).
- **Hosting the web app**: `vite build` outputs `dist/client` + `dist/server` (no deploy target is configured). Add a Nitro/Cloudflare/Netlify/Vercel target per the TanStack Start hosting docs.

## Style

Prettier (root `.prettierrc`): no semicolons, double quotes, 2-space indent, `trailingComma: es5`, 80 cols, `prettier-plugin-tailwindcss` (`cn`, `cva`). ESLint flat config per workspace extending `@workspace/eslint-config/react-internal`. TypeScript `strict` + `noUncheckedIndexedAccess`. Engines: Node >= 20 (CI uses 22), pnpm 11.9.0.
