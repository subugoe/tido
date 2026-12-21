declare module 'tify' {
  export interface TifyOptions {
    container?: string | HTMLElement
    manifestUrl?: string
    language?: string
    colorMode?: 'auto' | 'dark' | 'light' | 'system'
    view?: string | null
    views?: string[]
    viewer?: Record<string, unknown>
    translations?: Record<string, Record<string, string>>
  }

  // The subset of the OpenSeadragon viewer Tify exposes on its instance
  export interface TifyViewer {
    viewport: {
      zoomBy: (factor: number) => void
      applyConstraints: () => void
    }
    addHandler: (eventName: string, handler: (event: { message?: string }) => void) => void
  }

  // The members Tify's api plugin exposes on the instance (see tify/src/plugins/api.js)
  export interface TifyInstance {
    ready: Promise<void>
    mount: (container: string | HTMLElement) => void
    destroy: () => void
    updateOptions: (options: Partial<TifyOptions>) => void
    viewer?: TifyViewer
    resetImage: () => void
    toggleFullscreen: () => void
    setPage: (page: number) => void
  }

  const Tify: new (options?: TifyOptions) => TifyInstance
  export default Tify
}

declare module 'tify/dist/translations/de.json' {
  const translations: Record<string, string>
  export default translations
}
