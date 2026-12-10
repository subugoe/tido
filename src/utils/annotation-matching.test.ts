import { describe, expect, it } from 'vitest'
import { showNewlyDiscoveredTypes } from '@/utils/annotation-matching.ts'

const annotation = (id: string, annotationType: string, witnesses?: string[]) =>
  ({ id, body: { annotationType, value: '', ...(witnesses && { witnesses }) } }) as unknown as Annotation

const entry = (id: string, type: string, filtered: boolean, witnesses?: string[]) =>
  ({ annotation: annotation(id, type, witnesses), filtered, target: [] as Element[], nestedAnnotations: [] as Annotation[] })

const witnesses = [{ idno: 'A' }, { idno: 'B' }] as Witness[]

// what a second text gets from the matching while the panel only knows the types of the first one: the
// annotations of a type only the second text has are not among the active types yet
const map = () => ({
  person: entry('person', 'Person', true),
  place: entry('place', 'Place', false),
  variant: entry('variant', 'Variant', false, ['B']),
}) as unknown as MatchedAnnotationsMap

const options = {
  activeAnnotationTypes: { Person: [] } as AnnotationTypesDict,
  ignoreFilters: false,
  knownTypes: [{ type: 'Person', selected: true }],
  witnesses,
}

const shown = (result: MatchedAnnotationsMap) =>
  Object.values(result).filter(entry => entry.filtered).map(entry => entry.annotation.id)

describe('showNewlyDiscoveredTypes', () => {
  it('shows the annotations of the types the text is the first to discover', () => {
    expect(shown(showNewlyDiscoveredTypes(map(), ['Person', 'Place', 'Variant'], options)))
      .toEqual(['person', 'place', 'variant'])
  })

  it('keeps a known type the user switched off filtered out', () => {
    const result = showNewlyDiscoveredTypes({ ...map(), person: entry('person', 'Person', false) } as unknown as MatchedAnnotationsMap, ['Person', 'Place'], {
      ...options,
      activeAnnotationTypes: {},
      knownTypes: [{ type: 'Person', selected: false }],
    })
    expect(shown(result)).toEqual(['place'])
  })

  it('shows a new variant only for the witnesses of the panel', () => {
    const result = showNewlyDiscoveredTypes(map(), ['Variant'], { ...options, witnesses: [{ idno: 'A' }] as Witness[] })
    expect(shown(result)).toEqual(['person'])
  })

  it('returns the map as it is without active filters, with ignoreFilters or without new types', () => {
    const original = map()
    expect(showNewlyDiscoveredTypes(original, ['Place'], { ...options, activeAnnotationTypes: null })).toBe(original)
    expect(showNewlyDiscoveredTypes(original, ['Place'], { ...options, ignoreFilters: true })).toBe(original)
    expect(showNewlyDiscoveredTypes(original, ['Person'], options)).toBe(original)
  })
})
