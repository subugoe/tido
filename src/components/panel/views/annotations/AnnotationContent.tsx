import React, { FC } from 'react'
import { htmlToReact } from '@/utils/html-to-react.ts'

interface Props {
  body: AnnotationTextualBody
}

const AnnotationContent: FC<Props> = React.memo(({ body }) => {
  const children = React.useMemo(() => htmlToReact(body.value), [body.value])

  return <div>{children}</div>
})

export default AnnotationContent
