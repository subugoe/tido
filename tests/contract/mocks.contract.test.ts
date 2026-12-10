// Contract test: the mock API fixtures in tests/mocks must match the published TextAPI and
// Annotation API schemas (vendored in ./schemas, refresh with `npm run schemas:update`).
// The E2E suite and agents run against these mocks, so drift here means TIDO is tested against
// data no real backend sends.
//
// Fixtures that already deviate are recorded in ./known-violations.json. A fixture fails when it
// gains a violation that is not recorded, and when a recorded violation no longer occurs, so the
// list can only shrink. After fixing fixtures, regenerate it with:
//   UPDATE_CONTRACT_BASELINE=1 npm run test:unit -- tests/contract

import { describe, expect, it } from 'vitest'
import Ajv2020, { type ErrorObject } from 'ajv/dist/2020'
import addFormats from 'ajv-formats'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

type JsonObject = Record<string, unknown>
type OpenApiDoc = { components: { schemas: Record<string, { required?: string[] }> } }

const here = dirname(fileURLToPath(import.meta.url))
const mocksDir = join(here, '../mocks')
const baselinePath = join(here, 'known-violations.json')
const updateBaseline = process.env.UPDATE_CONTRACT_BASELINE === '1'

// Bookkeeping a server sets on every stored object. TIDO never reads them, so hand-written
// fixtures do not have to carry them.
const SERVER_MANAGED = ['created', 'modified', 'revision', 'total']

// Keywords that only report which alternative of an anyOf/oneOf/if did not match. The errors of
// the alternatives themselves say what is wrong, so these are dropped unless nothing else is left.
const BRANCH_KEYWORDS = ['type', 'anyOf', 'oneOf', 'if', 'const']

const loadSchema = (file: string): OpenApiDoc => {
  const doc = JSON.parse(readFileSync(join(here, 'schemas', file), 'utf8')) as OpenApiDoc
  for (const schema of Object.values(doc.components.schemas)) {
    if (schema.required) schema.required = schema.required.filter((key) => !SERVER_MANAGED.includes(key))
  }
  return doc
}

const ajv = new Ajv2020({ strict: false, allErrors: true })
addFormats(ajv)
ajv.addSchema(loadSchema('textapi-2.0.0.json'), 'textapi')
ajv.addSchema(loadSchema('annotationapi-0.1.0.json'), 'annotation')

const SCHEMAS = {
  collection: 'textapi#/components/schemas/TextApiCollection',
  manifest: 'textapi#/components/schemas/Manifest',
  item: 'textapi#/components/schemas/Item',
  annotationCollection: 'annotation#/components/schemas/Collection',
  annotationPage: 'annotation#/components/schemas/Page',
  annotation: 'annotation#/components/schemas/Annotation',
} as const

type Kind = keyof typeof SCHEMAS

// By the type the document declares, else by where it lives (some older fixtures omit the type).
const kindOf = (doc: JsonObject, path: string): Kind | null => {
  if (doc.type === 'AnnotationCollection') return 'annotationCollection'
  if (doc.type === 'AnnotationPage') return 'annotationPage'
  if (doc.type === 'Annotation') return 'annotation'
  if (doc.textapiType === 'TextApiCollection') return 'collection'
  if (doc.textapiType === 'TextApiManifest') return 'manifest'
  if (doc.textapiType === 'TextApiItem' || 'textItemType' in doc) return 'item'
  if (/collection/i.test(path)) return 'collection'
  if (/manifest/i.test(path)) return 'manifest'
  if (/item/i.test(path)) return 'item'
  return null
}

const listJson = (dir: string): string[] => readdirSync(dir).sort().flatMap((name) => {
  const path = join(dir, name)
  if (statSync(path).isDirectory()) return listJson(path)
  return path.endsWith('.json') ? [path] : []
})

// One line per kind of problem, with array indices collapsed so a problem repeated in every item
// is listed once.
const describeErrors = (errors: ErrorObject[]): string[] => {
  const specific = errors.filter((error) => !BRANCH_KEYWORDS.includes(error.keyword))
  const lines = (specific.length ? specific : errors).map((error) => {
    const path = error.instancePath.replace(/\/\d+(?=\/|$)/g, '/*') || '/'
    return `${path} ${error.message}${error.keyword === 'required' ? '' : ` ${JSON.stringify(error.params)}`}`
  })
  return [...new Set(lines)].sort()
}

const violationsOf = (path: string): string[] => {
  const doc = JSON.parse(readFileSync(path, 'utf8')) as JsonObject
  const kind = kindOf(doc, relative(mocksDir, path))
  if (!kind) return ['unclassified fixture: neither its type nor its path says which schema applies']
  const validate = ajv.getSchema(SCHEMAS[kind])!
  return validate(doc) ? [] : describeErrors(validate.errors ?? []).map((line) => `[${kind}] ${line}`)
}

// DTS fixtures (tests/mocks/dts) speak the DTS API, not TextAPI, and content states (content-states/, the
// bookmarked states TIDO opens) are IIIF Content State annotations, which TIDO reads itself - the schemas below do
// not apply to them.
const isOtherSpec = (file: string) => file.startsWith('dts/') || /(^|\/)content-states\//.test(file)
const fixtures = listJson(mocksDir)
  .map((path) => relative(mocksDir, path).replace(/\\/g, '/'))
  .filter((file) => !isOtherSpec(file))
const actual = Object.fromEntries(fixtures.map((file) => [file, violationsOf(join(mocksDir, file))]))
const baseline: Record<string, string[]> = existsSync(baselinePath)
  ? JSON.parse(readFileSync(baselinePath, 'utf8'))
  : {}

if (updateBaseline) {
  const recorded = Object.fromEntries(Object.entries(actual).filter(([, lines]) => lines.length))
  writeFileSync(baselinePath, JSON.stringify(recorded, null, 2) + '\n')
}

describe('mock API fixtures match the TextAPI and Annotation API schemas', () => {
  it('finds fixtures to check', () => {
    expect(fixtures.length).toBeGreaterThan(0)
  })

  it.skipIf(updateBaseline)('records no fixtures that no longer exist', () => {
    expect(Object.keys(baseline).filter((file) => !(file in actual))).toEqual([])
  })

  describe.skipIf(updateBaseline).each(fixtures)('%s', (file) => {
    const known = baseline[file] ?? []

    it('has no violations beyond the recorded ones', () => {
      expect(actual[file].filter((line) => !known.includes(line))).toEqual([])
    })

    it('still has every recorded violation (remove fixed ones from known-violations.json)', () => {
      expect(known.filter((line) => !actual[file].includes(line))).toEqual([])
    })
  })
})
