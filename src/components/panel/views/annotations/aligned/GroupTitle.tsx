import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge.tsx'

// The name of a group of annotations, e.g. "3 annotations".
export function useGroupName() {
  const { t } = useTranslation()
  return (count: number) => `${count} ${t('annotations')}`
}

// How a group shows its name: its size as a badge, followed by the word. Hidden from assistive
// technology - the element carrying it is labelled with the group name.
const GroupTitle: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation()

  return <>
    <Badge aria-hidden variant="muted" className="rounded-full px-1.5 leading-none tabular-nums">{count}</Badge>
    <span aria-hidden className="min-w-0 flex-1 truncate">{t('annotations')}</span>
  </>
}

export default GroupTitle
