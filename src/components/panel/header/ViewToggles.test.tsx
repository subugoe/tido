import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import ViewToggles from '@/components/panel/header/ViewToggles.tsx'
import { createPanelState, renderInPanel } from '@/test/render.tsx'
import { PanelViewState } from '@/types'

const text = (key: number, overrides: Partial<PanelViewState> = {}): PanelViewState =>
  ({ key, view: 'text', label: 'Text', visible: true, activeContentType: `type-${key}`, ...overrides })
const image = (key: number, overrides: Partial<PanelViewState> = {}): PanelViewState =>
  ({ key, view: 'image', visible: true, ...overrides })
const annotations = (key: number, overrides: Partial<PanelViewState> = {}): PanelViewState =>
  ({ key, view: 'annotations', visible: false, ...overrides })

function renderToggles(panelViews: PanelViewState[], annotationsCount = 2) {
  return renderInPanel(<ViewToggles />, {
    panel: {
      panelState: createPanelState({ panelViews }),
      filteredAnnotations: Array.from({ length: annotationsCount }, (_, i) => ({ id: `a${i}` }) as Annotation),
    },
  })
}

const toggle = (name: string | RegExp) => screen.getByRole('button', { name })

describe('ViewToggles', () => {
  afterEach(() => vi.useRealTimers())

  it('is not shown for a panel with a single view and no annotations', () => {
    const { container } = renderToggles([text(0)])
    expect(container).toBeEmptyDOMElement()
  })

  it('shows one toggle per pane, pressed while the pane is visible', () => {
    renderToggles([text(0), image(1, { visible: false }), annotations(2)])

    expect(screen.getByRole('toolbar', { name: 'views' })).toBeInTheDocument()
    expect(toggle('Text')).toHaveAttribute('aria-pressed', 'true')
    expect(toggle('image')).toHaveAttribute('aria-pressed', 'false')
    expect(toggle('annotations')).toHaveAttribute('aria-pressed', 'false')
  })

  it('leaves out omitted views', () => {
    renderToggles([text(0), image(1, { omitted: true }), annotations(2)])
    expect(screen.queryByRole('button', { name: 'image' })).not.toBeInTheDocument()
  })

  it('tells two text views of the same label apart by their content type', () => {
    renderToggles([text(0), text(1)])

    expect(toggle('type-0')).toBeInTheDocument()
    expect(toggle('type-1')).toBeInTheDocument()
  })

  it('points a toggle to the pane it controls, the annotations pane only while it is shown', () => {
    renderToggles([text(0), annotations(1)])

    expect(toggle('Text')).toHaveAttribute('aria-controls', 'tido-pane-panel-1-0')
    expect(toggle('annotations')).not.toHaveAttribute('aria-controls')
  })

  it('switches a view on', async () => {
    const user = userEvent.setup()
    const { panel } = renderToggles([text(0), image(1, { visible: false }), annotations(2, { visible: true })])

    await user.click(toggle('image'))

    expect(panel.updatePanel).toHaveBeenCalledWith({
      panelViews: [text(0), image(1, { visible: true }), annotations(2, { visible: true })],
    })
  })

  it('deselects the annotation when it closes the annotations', async () => {
    const user = userEvent.setup()
    const { panel } = renderToggles([text(0), annotations(1, { visible: true })])

    await user.click(toggle('annotations'))

    expect(panel.updatePanel).toHaveBeenCalledWith({
      panelViews: [text(0), annotations(1, { visible: false })],
      selectedAnnotation: null,
    })
  })

  it('keeps the last text or image view open and says so for a while', () => {
    vi.useFakeTimers()
    const { panel } = renderToggles([text(0), annotations(1)])
    const status = screen.getByRole('status')

    fireEvent.click(toggle('Text'))
    act(() => vi.advanceTimersByTime(50))

    expect(panel.updatePanel).not.toHaveBeenCalled()
    expect(status).toHaveTextContent('views_one_stays_visible')

    act(() => vi.advanceTimersByTime(4000))
    expect(status).toBeEmptyDOMElement()
  })

  it('clears the status once a view is switched', () => {
    vi.useFakeTimers()
    renderToggles([text(0), image(1, { visible: false }), annotations(2)])
    const status = screen.getByRole('status')

    fireEvent.click(toggle('Text'))
    act(() => vi.advanceTimersByTime(50))
    expect(status).toHaveTextContent('views_one_stays_visible')

    fireEvent.click(toggle('annotations'))
    expect(status).toBeEmptyDOMElement()
  })

  it('can not switch the annotations on without annotations, but off while they are shown', () => {
    const { unmount } = renderToggles([text(0), annotations(1)], 0)
    expect(toggle('annotations')).toBeDisabled()
    unmount()

    renderToggles([text(0), annotations(1, { visible: true })], 0)
    expect(toggle('annotations')).toBeEnabled()
  })
})
