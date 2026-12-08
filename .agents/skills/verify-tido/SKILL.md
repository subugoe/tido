---
name: verify-tido
description: Verify a TIDO change in the running viewer. Use before reporting a UI or behaviour change as done, and to reproduce a reported bug in the browser.
---

# Verify a TIDO change

A change is _verified_ when you have watched it behave correctly in the running viewer, under the config that exercises it, and the checks in step 4 are green. Passing unit tests alone is not verified.

## 1. Pick the fixture

Every page TIDO shows comes from the mock API in `tests/mocks/<project>/`. Choose the project that exercises the change:

| Project | Exercises |
|---|---|
| `example` | the default: panels, text views, content types, annotations (list and aligned), filters, cross-refs, tree, images, share URLs |
| `example-synopsis-2`, `example-synopsis-scroll`, `example-disable-synopsis` | synopsis: witnesses, scroll sync, disabled selection |
| `bdn` | single-root and variant annotation filters |
| `4w` | German UI, assets, tree root node |
| `example-with-iiif` | IIIF images |
| `example-embedded`, `gfl` | embedded data shapes, no E2E coverage |

The Cypress spec for a feature (`tests/cypress/e2e/*.cy.js`) already contains a config that reaches it. Copy the config from there before writing a new one.

## 2. Start the viewer

Start the mock API on :8181 with `npm run api` in the background. Then pick one way to start the viewer:

- **Iterating on source** → `npm run dev <config>` serves :5173 with hot reload and the config from `examples/config/<config>.json`. Write a new config file there if none fits.
- **An exact state, or reproducing an E2E failure** → `npm run preview:examples` builds and serves :2222. `/e2e.html` takes the whole config as URL params, e.g. `/e2e.html?panels[0].collection=http://localhost:8181/example/collections/example.json&annotations.defaultMode=aligned&theme[mode]=dark`. It serves a build, so run it again after every source change.

## 3. Drive it

Open the page in the built-in browser. Read state from the accessibility tree and page text; take screenshots only for layout, such as alignment, overlap or scroll position. `data-cy` attributes exist in dev and E2E builds and are stripped from the published bundle.

Exercise the change, then one neighbouring path it could break: the other annotation mode, dark theme, a second panel, the next item.

## 4. Run the checks

- `npm run test:unit`, `npm run lint`, `npm run typecheck`
- The Cypress specs of the touched feature, plus `accessibility.cy.js` for any UI change. Run them against :2222 with :8181 up: `npx cypress run --browser chrome --headless --spec tests/cypress/e2e/<spec>.cy.js`. On Windows, Cypress prints "failed to trash the existing run results" at start; it does not affect the result.
- After changing a fixture in `tests/mocks`, the contract test (`tests/contract/`) tells you whether it still matches the TextAPI / Annotation API schemas. Its header explains the known-violations baseline.

## 5. Keep what you found

A bug you found by driving the viewer becomes a regression test before it is fixed: a Vitest spec if the logic can be reached without a DOM, otherwise a Cypress spec using the config from step 2.
