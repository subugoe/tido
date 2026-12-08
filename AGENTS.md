# TIDO — Agent guidance

## Project

TextAPI viewer (React 19, TypeScript, Vite 5, TailwindCSS 4, Zustand, Radix UI, OpenSeadragon 5, Cypress).

Two build outputs from one source tree:
- **React library** (`src/index.ts`) → `dist/index.es.js` + `dist/index.cjs.js` + `dist/types.d.ts`
- **Embedded bundle** (`src/index.embed.tsx`) → `dist/tido.min.js` + `dist/tido.min.css`

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on `localhost:5173`. Supports `npm run dev [project-name]` to load a config from `examples/config/`. Uses custom `vite-start.js` wrapper. |
| `npm run build` | Runs `build:lib` then `build:embed`. |
| `npm run lint` | ESLint flat config (`eslint.config.js`), src only. |
| `npm run typecheck` | `tsc --noEmit` (separate from lint). |
| `npm run test` | Full E2E suite: builds lib & embed, starts examples server on `:2222`, runs Cypress headless. |
| `npm run test:unit` | Vitest unit tests, `src/**/*.test.ts`. |
| `npm run api` | Mock API on `:8181` from `tests/mocks/`. Required for tests. |
| `npm run preview:examples` | Build + copy to `examples/dist/` + serve examples on `:2222`. |

## Testing

**Verifying a change** in the running viewer (which mock fixture, dev server vs `e2e.html`, which checks): the `verify-tido` skill in `.agents/skills/`.

### Unit (Vitest)

- Specs next to the module they test (`src/**/*.test.ts`), run with `npm run test:unit` — on the source, no build or mock API needed
- Node environment without a DOM (`vitest.config.ts`): stub `window` where the code under test reads it
- For logic that needs no browser (utils, config validation, stores)

### Component (Vitest + Testing Library)

- Specs next to the component as `*.test.tsx`, run in jsdom by the `component` project of `vitest.config.ts` (part of `npm run test:unit`; `npx vitest run --project component` alone)
- Render with `renderInPanel(ui, { panel, config })` from `src/test/render.tsx`: it provides the panel context (setters are `vi.fn()` spies; pass only what the component reads), the config (defaults + overrides) and i18n. Translations render as their keys, so query by key: `getByRole('button', { name: 'copy_link' })`
- Query by role and accessible name, interact with `userEvent`; use fake timers for timed UI (status messages, copy confirmation)
- `src/test/setup.ts` holds the jsdom stubs Radix needs (ResizeObserver, pointer capture, scrollIntoView)
- For interactions and states of one component; flows across panels, layout and real data stay in E2E

### Contract (Vitest)

- `tests/contract/` validates every JSON fixture in `tests/mocks/` against the TextAPI 2.0.0 and Annotation API 0.1.0 schemas, vendored in `tests/contract/schemas/` (refresh with `npm run schemas:update`); runs as part of `npm run test:unit`
- Existing deviations are recorded in `tests/contract/known-violations.json`, which may only shrink: fix the fixture rather than extend the baseline

### E2E (Cypress)

All E2E tests run against production builds only.

- Specs at `tests/cypress/e2e/`
- Helpers in `tests/cypress/support/` (globals.js, tree-helpers.js, panel-helpers.js)
- `data-cy` attributes used for selectors — stripped from production builds by a custom Vite plugin
- Mock API needed: start `npm run api` (port 8181) before tests
- Default command timeout: 4000ms
- Accessibility: `cy.checkAccessibility()` (`support/a11y-helpers.js`) runs axe-core's WCAG 2.1 A/AA rules and prints each violation; `accessibility.cy.js` covers the main UI states, with currently failing rules listed in its `KNOWN` map

**Quick run**: `tests/run-e2e.sh` (starts API, builds + serves examples on :2222, then runs Cypress headless).

`tests/run-e2e.sh [--no-serve] [--spec "..."]` picks an available Chrome/Chromium (system, Playwright or Puppeteer cache) and sets `LD_LIBRARY_PATH` to locally-extracted NSS/NSPR libs when the system packages are missing. On a properly set-up machine the plain `npm run test` works instead — it needs system libs + a Chrome install:

```bash
sudo apt-get install -y libnss3 libnspr4   # Cypress/Electron NSS libs
# full headless GUI stack if not present:
sudo apt-get install -y libgtk-3-0 libgbm-dev libnotify-dev libxss1 libasound2 libxtst6 xauth xvfb
```

## Architecture

- Zustand stores in `src/store/`: UIStore, PanelStore, ConfigStore, DataStore
- Config via: constructor arg, `<script id="tido-config">`, or URL params (e2e.html)
- Tailwind scoped under `.tido` (`important: '.tido'` in tailwind.config.js)
- i18n via react-i18next with translations in `public/translations/`
- Custom Vite build plugins: `inject-config`, `remove-attrs` (strips `data-cy` in production), `fix-tailwind-scoping`, `postcss-remove-layer`

## Conventions

- Single quotes, no semis, 2-space indent (enforced by ESLint)
- React components: arrow functions (`react/function-component-definition`)
- Logic out of views: decisions and derivations live in `src/utils/` as plain functions with a `*.test.ts` beside them (e.g. `panel-state.ts`, `panel-resolve.ts`); components and providers read state, call them, and render
- Path aliases: `@/` → `src/`
- Paths in `tsconfig.json`: `@/*` → `src/*`

## Known quirks

- `.nvmrc` says v24 (local dev); CI matrix runs Node 24 and 26; GitHub Pages builds on 24
- `npm run lint` currently produces ~84 lines of warnings (mostly `exhaustive-deps`) — not blocking
- `typecheck` passed cleanly
- Branching: git flow, feature branches off `develop`, PRs to `develop`/`main`/`next`
