import { FC } from 'react'
import { Badge } from '@/components/ui/badge.tsx'
import { cn } from '@/lib/utils.ts'

// The type label of an annotation as a rounded badge. Hidden from assistive technology - the element
// it sits in is labelled with the annotation's title, which names the type.
const TypeBadge: FC<{ label: string, className?: string }> = ({ label, className }) => (
  <Badge aria-hidden variant="muted" className={cn('shrink-0 rounded-full px-1.5 leading-none', className)}>{label}</Badge>
)

export default TypeBadge
