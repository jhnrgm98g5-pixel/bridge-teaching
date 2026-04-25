# Bridge Teaching

  Standalone export of the Bridge Teaching app, originally part of the Louisville Bridge Center monorepo.

  ## Run on Replit

  1. Create a new Replit (Node.js).
  2. Upload/extract this folder into the project root.
  3. In the shell, run:

  ```
  pnpm install
  pnpm dev
  ```

  The Run button is preconfigured to `pnpm dev`.

  ## Run locally

  Requires Node.js 20+ and `pnpm` (`npm i -g pnpm`).

  ```
  pnpm install
  pnpm dev
  ```

  App will be served on `http://localhost:5173` (or the `PORT` env var if set).

  ## Scripts

  - `pnpm dev` — start the Vite dev server
  - `pnpm build` — build for production into `dist/`
  - `pnpm serve` — preview the production build
  - `pnpm typecheck` — run TypeScript without emitting

  ## API backend

  This app proxies `/api/*` requests to a backend. By default it points to `http://localhost:8080`. Set `API_TARGET` to override (e.g. `API_TARGET=https://my-api.example.com`).

  ## Notes

  - The original monorepo `@workspace/*` workspace deps are not used by the app source — they were only present transitively. They have been removed from this standalone bundle.
  - All `catalog:` version references have been resolved to concrete versions.
  