import { FC, MutableRefObject, useEffect, useRef, useState } from 'react'
import Tify, { TifyInstance } from 'tify'
import deTranslations from 'tify/dist/translations/de.json'
import { useErrorBoundary } from 'react-error-boundary'

import { usePanel } from '@/contexts/PanelContext.tsx'
import { useConfig } from '@/contexts/ConfigContext.tsx'
import { useUIStore } from '@/store/UIStore.tsx'
import { createTifyManifestUrl } from '@/utils/tify-manifest.ts'
import Loading from '@/components/ui/loading.tsx'

// The actions of the image view header, forwarded to the Tify instance once it is ready.
export interface TifyControls {
  zoomIn: () => void
  zoomOut: () => void
  reset: () => void
  toggleFullscreen: () => void
}

interface Props {
  controlsRef: MutableRefObject<TifyControls | null>
}

// Tify has no API to load a new manifest, so the instance is replaced whenever the item changes.
const TifyRenderer: FC<Props> = ({ controlsRef }) => {
  const { panelState, usePanelTranslation, loading: loadingPanel } = usePanel()
  const { lang } = useConfig()
  const { t } = usePanelTranslation()
  const { showBoundary } = useErrorBoundary()
  const theme = useUIStore(state => state.theme)

  const containerRef = useRef<HTMLDivElement>(null)
  const tifyRef = useRef<TifyInstance | null>(null)
  const imageUrl = panelState?.item?.images?.[0]?.id
  const label = panelState?.item?.titles?.[0] ?? undefined
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!imageUrl || loadingPanel || !containerRef.current) return

    setLoading(true)
    const manifestUrl = createTifyManifestUrl(imageUrl, label)
    const tify = new Tify({
      container: containerRef.current,
      manifestUrl,
      colorMode: theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : 'system',
      // Inline overrides keep Tify's UI translated without fetching its translation files at runtime.
      language: 'en',
      translations: lang === 'de' ? { en: deTranslations } : {},
      view: null,
      views: [],
    })
    tifyRef.current = tify

    tify.ready.then(() => {
      setLoading(false)

      // Image load failures only show Tify's own error box - forward them to TIDO's error boundary.
      tify.viewer?.addHandler('open-failed', (event) => {
        console.error(event.message)
        showBoundary(t('could_not_load_image'))
      })

      // Tify's own controls are hidden - the image view header forwards its actions to the instance.
      const viewer = tify.viewer
      controlsRef.current = {
        zoomIn: () => {
          viewer?.viewport.zoomBy(1.5)
          viewer?.viewport.applyConstraints()
        },
        zoomOut: () => {
          viewer?.viewport.zoomBy(1 / 1.5)
          viewer?.viewport.applyConstraints()
        },
        reset: () => tify.resetImage(),
        toggleFullscreen: () => tify.toggleFullscreen(),
      }
    }, () => showBoundary(t('could_not_load_image')))

    return () => {
      tify.destroy()
      URL.revokeObjectURL(manifestUrl)
      tifyRef.current = null
      controlsRef.current = null
    }
  }, [imageUrl, label, loadingPanel, lang, controlsRef])

  // Theme changes do not reload the document - Tify can switch its color mode in place.
  useEffect(() => {
    tifyRef.current?.updateOptions({
      colorMode: theme === 'dark' ? 'dark' : theme === 'light' ? 'light' : 'system',
    })
  }, [theme])

  return (
    <>
      <div ref={containerRef} className="w-full h-full" />
      {loading && <div className="absolute z-50 bg-background w-full h-full">
        <Loading />
      </div>}
    </>
  )
}

export default TifyRenderer
