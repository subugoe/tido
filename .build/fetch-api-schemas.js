// Refreshes the API schemas the contract tests validate the mock fixtures against.
// Usage: node .build/fetch-api-schemas.js

import { writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const TARGET_DIR = resolve(__dirname, '../tests/contract/schemas')

const SCHEMAS = {
  'textapi-2.0.0.json': 'https://editions.sub.uni-goettingen.de/textapi-specs/2.0.0/schema.json',
  'annotationapi-0.1.0.json': 'https://editions.sub.uni-goettingen.de/annotationapi-specs/0.1.0/schema.json',
}

for (const [file, url] of Object.entries(SCHEMAS)) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Fetching ${url} failed: ${response.status}`)
  const schema = await response.json()
  writeFileSync(resolve(TARGET_DIR, file), JSON.stringify(schema, null, 2) + '\n')
  console.log(`${file} <- ${url}`)
}
