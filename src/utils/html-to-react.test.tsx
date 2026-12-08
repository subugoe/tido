import { describe, expect, it } from 'vitest'
import { isValidElement, ReactElement } from 'react'
import { render } from '@testing-library/react'

import { htmlToReact, parseStyleString } from '@/utils/html-to-react.ts'

const markup = (html: unknown, translate?: (text: string) => string) =>
  render(<>{htmlToReact(html, translate)}</>).container.innerHTML

describe('htmlToReact', () => {
  it('renders nothing for a value that is no string', () => {
    expect(htmlToReact(undefined)).toBeNull()
    expect(htmlToReact(42)).toBeNull()
  })

  it('keeps plain text as it is', () => {
    expect(htmlToReact('Goethe')).toEqual(['Goethe'])
  })

  it('renders elements with their attributes as React props', () => {
    expect(markup('<p class="note" style="font-weight: bold; color: red">A <i>b</i></p>'))
      .toBe('<p class="note" style="font-weight: bold; color: red;">A <i>b</i></p>')
    expect(markup('<label for="x" tabindex="0">X</label>')).toBe('<label for="x" tabindex="0">X</label>')
    expect(markup('<table><tbody><tr><td colspan="2"></td></tr></tbody></table>'))
      .toBe('<table><tbody><tr><td colspan="2"></td></tr></tbody></table>')
  })

  it('adds no class attribute to elements without one', () => {
    expect(markup('<b>x</b>')).toBe('<b>x</b>')
  })

  it('gives each top level element a key', () => {
    const elements = htmlToReact('<b>a</b><i>b</i>') as ReactElement[]
    expect(elements.every(isValidElement)).toBe(true)
    expect(elements.map(element => element.key)).toEqual(['0', '1'])
  })

  it('leaves out inline event handlers and forbidden tags', () => {
    expect(markup('<img src="a.png" onerror="alert(1)"><script>alert(2)</script><iframe src="x"></iframe>ok'))
      .toBe('<img src="a.png">ok')
  })

  it('passes each text through translate', () => {
    expect(markup('<span>yes</span> and no', text => text.toUpperCase())).toBe('<span>YES</span> AND NO')
  })
})

describe('parseStyleString', () => {
  it('turns css declarations into a style object with camel cased keys', () => {
    expect(parseStyleString('background-color: red; ; margin-top:2px;broken')).toEqual({
      backgroundColor: 'red',
      marginTop: '2px',
    })
  })
})
