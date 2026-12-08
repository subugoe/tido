import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'

import MetadataValue from '@/components/metadata/MetadataValue.tsx'
import { renderInPanel } from '@/test/render.tsx'

describe('MetadataValue', () => {
  it('renders nothing without a value', () => {
    const { container } = renderInPanel(<MetadataValue />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders the html of a value as elements', () => {
    const { container } = renderInPanel(<MetadataValue value={'Edited by <a href="https://example.org" class="link">Jane</a>'} />)

    expect(screen.getByRole('link', { name: 'Jane' })).toHaveAttribute('href', 'https://example.org')
    expect(screen.getByRole('link', { name: 'Jane' })).toHaveClass('link')
    expect(container).toHaveTextContent('Edited by Jane')
  })

  it('translates the texts of a value', () => {
    const translate = { usePanelTranslation: () => ({ t: (key: string) => ({ manuscript: 'Handschrift' })[key] ?? key }) as never }
    renderInPanel(<MetadataValue value="<em>manuscript</em>" />, { panel: translate })

    expect(screen.getByText('Handschrift').tagName).toBe('EM')
  })
})
