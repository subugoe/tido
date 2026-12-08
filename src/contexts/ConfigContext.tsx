import { createContext, useContext, useEffect, useState } from 'react'
import { I18nextProvider } from 'react-i18next'
import { i18n as I18n } from 'i18next'
import { TidoConfig } from '@/types'
import { mergeAndValidateConfig, mergeAndValidateI18nConfig } from '@/utils/config/config.ts'
import { getColors } from '@/utils/colors.ts'
import { useDataStore } from '@/store/DataStore.tsx'
import { useUIStore } from '@/store/UIStore.tsx'
import { createI18n } from '@/utils/translations.ts'
import { logError } from '@/utils/custom-error.ts'
import Loading from '@/components/ui/loading.tsx'
import { defaultConfig } from '@/utils/config/default-config.ts'
import { useSynopsisStore } from '@/store/SynopsisStore.tsx'

type ConfigProviderProps = {
  children: React.ReactNode
  userConfig?: Partial<TidoConfig>
}

function createThemeStyles(config: TidoConfig) {
  const { theme } = config
  let styleEl = document.getElementById('tido-theme')

  if (!styleEl) {
    styleEl = document.createElement('style')
    styleEl.id = 'tido-theme'
    document.head.appendChild(styleEl)
  }

  styleEl.innerHTML = `.tido {${getColors(theme.primaryColor)}}`
}

export const ConfigContext = createContext<TidoConfig>(null)

export const ConfigProvider = ({ userConfig, children }: ConfigProviderProps) => {

  const [config, setConfig] = useState<TidoConfig>(null)
  const [i18n, setI18n] = useState<I18n | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  const createTreeNodes = useDataStore.getState().createTreeNodes


  useEffect(() => {
    async function initApp() {
      let instance: I18n | null = null
      try {
        setLoading(true)

        const { errors: i18nErrors, ...i18nConfig } = mergeAndValidateI18nConfig(userConfig)
        instance = createI18n(i18nConfig.translations, i18nConfig.lang)
        setI18n(instance)

        const { config, errors } = await mergeAndValidateConfig(userConfig, defaultConfig, i18nConfig, instance.t)

        const allErrors = { ...i18nErrors, ...errors }
        if (Object.keys(allErrors).length > 0) console.error(allErrors)

        createThemeStyles(config)

        // Use the configured theme mode as the instance default, unless the user has
        // already picked a theme (persisted by the theme toggle in localStorage).
        if (!localStorage.getItem('tido-theme')) {
          useUIStore.getState().updateTheme(config.theme.mode)
        }

        await Promise.all(
          config.rootCollections.map(url => useDataStore.getState().initCollection(url))
        )

        createTreeNodes(config.rootCollections).catch(e => logError(e, instance.t))

        setConfig(config)

        config.rootCollections.forEach(url =>
          useSynopsisStore.getState().addSyncAnnotationsFromCollection(url).catch(e => logError(e, instance.t))
        )

      } catch(e) {
        if (instance) logError(e, instance.t)
        else console.error(e)
      } finally {
        setLoading(false)
      }
    }

    initApp()
  }, [userConfig])


  if (loading) {
    return <div className="absolute z-10 bg-background left-0 top-0 w-full h-full">
      <Loading />
    </div>
  }

  const configProvider = (
    <ConfigContext.Provider value={config}>
      {children}
    </ConfigContext.Provider>
  )

  if (!i18n) return configProvider

  return (
    <I18nextProvider i18n={i18n}>
      {configProvider}
    </I18nextProvider>
  )
}

export const useConfig = () => {
  const context = useContext(ConfigContext)

  if (context === undefined)
    throw new Error('useConfig must be used within a AppProvider')

  return context
}
