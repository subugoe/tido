import { createRoot } from 'react-dom/client'

import 'tify/dist/tify.css'
import '@/css/style.css'

import { Tido as TidoApp } from './components/Tido.tsx'
import { defaultConfig } from '@/utils/config/default-config.ts'
import { encodeState, decodeState } from '@/utils/bookmarking.ts'
import { getShareUrl } from '@/utils/share.ts'
import { TidoConfig, TidoInstance, ThemeConfig, TidoContentState, GetShareUrlOptions } from '@/types'
import { useUIStore } from '@/store/UIStore.tsx'

declare global {
  interface Window {
    Tido: TidoInstance & {
      encodeState: (state: TidoContentState) => Promise<string>
      decodeState: (encoded: string) => Promise<TidoContentState>
      getShareUrl: (options?: GetShareUrlOptions) => Promise<string>
    }
  }
}

function Tido(this: TidoInstance, config: Partial<TidoConfig> = {}) {
  const { container } = config
  const containerEl = document.querySelector(container ?? defaultConfig.container)
  const { updateTheme } = useUIStore.getState()

  if (!containerEl) {
    throw new Error('Container element not found')
  }

  this.setTheme = (newTheme: ThemeConfig['mode']) => {
    updateTheme(newTheme)
  }

  const handleReady = () => this.onReady?.()
  const handleThemeChange = (theme: ThemeConfig['mode']) => this.onThemeChange?.(theme)

  createRoot(containerEl).render(
    <TidoApp
      config={config}
      onReady={handleReady}
      onThemeChange={handleThemeChange}
    />
  )
}

const tidoInstance = Tido as unknown as Window['Tido']

window.Tido = tidoInstance
window.Tido.encodeState = encodeState
window.Tido.decodeState = decodeState
window.Tido.getShareUrl = getShareUrl

export default window.Tido
