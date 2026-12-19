# <!-- @brand:appName -->My App<!-- /@brand:appName -->

<!-- @brand:descriptionShort -->One sentence that says what My App does.<!-- /@brand:descriptionShort -->

A pnpm + [Turborepo](https://turborepo.dev) monorepo template with a browser extension ([WXT](https://wxt.dev) + React) and a web app ([TanStack Start](https://tanstack.com/start)) sharing one UI package, one set of lint/TS configs, and one brand + version source of truth.

## Structure

| Path                         | Package                        | Description                                      |
| ---------------------------- | ------------------------------ | ------------------------------------------------ |
| `apps/extension`             | `@workspace/extension`         | WXT browser extension (Chrome + Firefox, MV3)    |
| `apps/web`                   | `@workspace/web`               | TanStack Start site (SSR, Vite, file routes)     |
| `packages/ui`                | `@workspace/ui`                | Shared Tailwind v4 + shadcn-style components     |
| `packages/eslint-config`     | `@workspace/eslint-config`     | Shared ESLint flat configs                       |
| `packages/typescript-config` | `@workspace/typescript-config` | Shared tsconfig presets                          |
| `brand.json`                 | —                              | Single source of truth for brand, copy, version  |
| `scripts/`                   | —                              | `sync-brand.mjs`, `release-tag-sync.mjs`         |

## Getting started

```bash
pnpm install                                   # also runs `wxt prepare`
cp apps/extension/.env.example apps/extension/.env.local
cp apps/web/.env.example apps/web/.env.local

pnpm dev            # extension + web together
pnpm dev:web        # web only      -> http://localhost:3000
pnpm dev:ext        # extension     -> Chrome (dev server :3001)
pnpm dev:firefox    # extension     -> Firefox
```

## Make it yours

1. Edit **`brand.json`** (name, slug, identifier, repository, copy, Firefox `geckoId`).
2. Run `pnpm sync-brand`. Never edit the generated files by hand.
3. Replace `apps/extension/assets/icon.svg` (icons are generated for every size) and `apps/web/public/og.png`.
4. Add UI: `pnpm dlx shadcn@latest add dialog -c packages/ui` (components land in `packages/ui/src/components`).

## Brand sync

`brand.json` feeds every consumer so names and versions can't drift:

| Consumer                                  | What is written                            |
| ----------------------------------------- | ------------------------------------------ |
| `package.json` (root, extension, web)     | `version` (+ extension `description`)      |
| `apps/extension/lib/brand.ts`             | typed `brand` (generated)                  |
| `apps/web/src/lib/brand.ts`               | typed `brand` for SEO/UI (generated)       |
| `README.md`                               | `<!-- @brand:key -->…<!-- /@brand:key -->` |

```bash
pnpm sync-brand          # rewrite consumers
pnpm sync-brand:check    # exit 1 on drift (CI runs this)
```

The extension manifest name/description, zip names and Firefox add-on id all come from `brand.ts`. To add a consumer, add an entry to `targets` in `scripts/sync-brand.mjs`.

## Releasing

`brand.json` → `version` is the only version you ever change, via the release script:

```bash
pnpm release:tag patch            # or minor | major | 1.2.3
pnpm release:tag minor --dry-run  # preview only
pnpm release:tag patch --no-push  # commit + tag locally
```

It requires a clean git tree, bumps `brand.json`, runs `sync-brand`, commits `chore(release): vX.Y.Z`, tags `vX.Y.Z` and pushes. The pushed tag triggers `.github/workflows/release.yml`, which re-checks brand/typecheck/lint, builds Chrome + Firefox zips (`wxt zip`) and attaches them to a GitHub Release. Set the `VITE_WEB_URL` repository variable so release builds point at your production web origin.

## Commands

```bash
pnpm build | lint | typecheck | format   # all workspaces via turbo
pnpm zip                                 # Chrome + Firefox store zips
pnpm turbo typecheck --filter=@workspace/web
```

CI (`.github/workflows/ci.yml`) runs brand check → typecheck → lint → build on every PR.

## License

[MIT](<!-- @brand:licenseUrl -->https://github.com/your-org/my-app/blob/main/LICENSE<!-- /@brand:licenseUrl -->)
