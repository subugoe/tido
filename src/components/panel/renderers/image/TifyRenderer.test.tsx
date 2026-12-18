import { MutableRefObject } from 'react'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from 'react-error-boundary'

import TifyRenderer, { TifyControls } from '@/components/panel/renderers/image/TifyRenderer.tsx'
import ImageActionButtons from '@/components/panel/views/image/ImageActionButtons.tsx'
import { createPanelState, renderInPanel } from '@/test/render.tsx'
import { useUIStore } from '@/store/UIStore.tsx'

interface TifyStub {
  options: Record<string, unknown>
  ready: Promise<void>
  destroy: ReturnType<typeof vi.fn>
  updateOptions: ReturnType<typeof vi.fn>
  resetImage: ReturnType<typeof vi.fn>
  toggleFullscreen: ReturnType<typeof vi.fn>
  viewer: {
    viewport: { zoomBy: ReturnType<typeof vi.fn>, applyConstraints: ReturnType<typeof vi.fn> }
    addHandler: ReturnType<typeof vi.fn>
  }
}

const { TifyMock, instances } = vi.hoisted(() => {
  const instances: TifyStub[] = []
  const TifyMock = vi.fn(function (this: TifyStub, options: Record<string, unknown>) {
    const instance: TifyStub = {
      options,
      ready: Promise.resolve(),
      destroy: vi.fn(),
      updateOptions: vi.fn(),
      resetImage: vi.fn(),
      toggleFullscreen: vi.fn(),
      viewer: {
        viewport: { zoomBy: vi.fn(), applyConstraints: vi.fn() },
        addHandler: vi.fn(),
      },
    }
    instances.push(instance)
    return instance
  })
  return { TifyMock, instances }
})

vi.mock('tify', () => ({ default: TifyMock }))

const imageUrl = 'https://example.org/iiif/1234/info.json'

function panelOverrides(loading = false) {
  return {
    loading,
    panelState: createPanelState({
      item: { images: [{ id: imageUrl }], titles: ['Page 1'] } as Item,
    }),
  }
}

function renderRenderer(loading = false, config = {}) {
  const controlsRef: MutableRefObject<TifyControls | null> = { current: null }
  const view = renderInPanel(
    <ErrorBoundary fallback={<div>error</div>}><TifyRenderer controlsRef={controlsRef} /></ErrorBoundary>,
    { panel: panelOverrides(loading), config },
  )
  return { ...view, controlsRef }
}

describe('TifyRenderer', () => {
  beforeEach(() => {
    instances.length = 0
    TifyMock.mockClear()
    URL.createObjectURL = vi.fn(() => 'blob:tido-manifest')
    URL.revokeObjectURL = vi.fn()
    useUIStore.getState().updateTheme('light')
  })

  it('mounts Tify with a generated manifest URL', async () => {
    renderRenderer()

    expect(TifyMock).toHaveBeenCalledTimes(1)
    expect(instances[0].options).toMatchObject({
      container: expect.any(HTMLElement),
      manifestUrl: 'blob:tido-manifest',
      colorMode: 'light',
      view: null,
      views: [],
    })
    await waitFor(() => expect(document.querySelector('[role="status"]')).toBeNull())
  })

  it('waits for the panel before mounting', () => {
    renderRenderer(true)

    expect(TifyMock).not.toHaveBeenCalled()
  })

  it('destroys the instance, clears the controls and revokes the manifest URL on unmount', async () => {
    const { unmount, controlsRef } = renderRenderer()
    await waitFor(() => expect(controlsRef.current).not.toBeNull())

    unmount()

    expect(instances[0].destroy).toHaveBeenCalledTimes(1)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:tido-manifest')
    expect(controlsRef.current).toBeNull()
  })

  it('forwards the image actions to the Tify instance', async () => {
    const { controlsRef } = renderRenderer()
    await waitFor(() => expect(controlsRef.current).not.toBeNull())

    act(() => controlsRef.current?.zoomIn())
    expect(instances[0].viewer.viewport.zoomBy).toHaveBeenCalledWith(1.5)
    expect(instances[0].viewer.viewport.applyConstraints).toHaveBeenCalled()

    act(() => controlsRef.current?.zoomOut())
    expect(instances[0].viewer.viewport.zoomBy).toHaveBeenLastCalledWith(1 / 1.5)

    act(() => controlsRef.current?.reset())
    expect(instances[0].resetImage).toHaveBeenCalledTimes(1)

    act(() => controlsRef.current?.toggleFullscreen())
    expect(instances[0].toggleFullscreen).toHaveBeenCalledTimes(1)
  })

  it('shows the error fallback when the image cannot be opened', async () => {
    renderRenderer()
    await waitFor(() => expect(instances[0].viewer.addHandler).toHaveBeenCalled())

    const openFailed = instances[0].viewer.addHandler.mock.calls
      .find(([eventName]) => eventName === 'open-failed')?.[1] as (event: { message?: string }) => void
    act(() => openFailed({ message: 'HTTP 404' }))

    expect(await screen.findByText('error')).toBeVisible()
  })

  it('changes the color mode without remounting', async () => {
    renderRenderer()
    await waitFor(() => expect(document.querySelector('[role="status"]')).toBeNull())

    act(() => useUIStore.getState().updateTheme('dark'))

    expect(TifyMock).toHaveBeenCalledTimes(1)
    expect(instances[0].updateOptions).toHaveBeenCalledWith({ colorMode: 'dark' })
  })

  it('passes the German strings inline when TIDO is in German', () => {
    renderRenderer(false, { lang: 'de' })

    expect(instances[0].options.translations).toEqual({ en: expect.objectContaining({ Brightness: 'Helligkeit' }) })
  })

  it('replaces the instance when the item changes', () => {
    const view = renderRenderer()
    expect(TifyMock).toHaveBeenCalledTimes(1)

    const item = view.panel.panelState?.item as Item
    item.images[0].id = 'https://example.org/iiif/5678/info.json'
    view.rerender(
      <ErrorBoundary fallback={<div>error</div>}><TifyRenderer controlsRef={view.controlsRef} /></ErrorBoundary>,
    )

    expect(instances[0].destroy).toHaveBeenCalledTimes(1)
    expect(TifyMock).toHaveBeenCalledTimes(2)
  })
})

describe('ImageActionButtons', () => {
  it('forwards the button clicks through the controls ref', async () => {
    const user = userEvent.setup()
    const controlsRef: MutableRefObject<TifyControls | null> = {
      current: { zoomIn: vi.fn(), zoomOut: vi.fn(), reset: vi.fn(), toggleFullscreen: vi.fn() },
    }

    renderInPanel(<ImageActionButtons controlsRef={controlsRef} />)

    await user.click(screen.getByTitle('Zoom In'))
    expect(controlsRef.current?.zoomIn).toHaveBeenCalledTimes(1)

    await user.click(screen.getByTitle('Toggle full page'))
    expect(controlsRef.current?.toggleFullscreen).toHaveBeenCalledTimes(1)
  })
})
