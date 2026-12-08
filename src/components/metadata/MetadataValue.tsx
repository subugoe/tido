import { FC, useMemo } from 'react'

import { usePanel } from '@/contexts/PanelContext.tsx'
import { htmlToReact } from '@/utils/html-to-react.ts'

interface MetadataValueProps {
  value?: string
}

// A metadata value may hold HTML - each text in it is translated, as values can be translation keys
const MetadataValue: FC<MetadataValueProps> = ({ value }) => {
  const { usePanelTranslation } = usePanel()
  const { t } = usePanelTranslation()

  const children = useMemo(() => htmlToReact(value, text => t(text)), [value, t])

  return <>{children}</>
}

export default MetadataValue
