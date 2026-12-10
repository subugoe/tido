import { FC } from 'react'
import AnnotationsViewHeader from '@/components/panel/views/annotations/AnnotationsViewHeader.tsx'
import AnnotationsViewContent from '@/components/panel/views/annotations/AnnotationsViewContent.tsx'
import { ErrorBoundary } from 'react-error-boundary'
import AnnotationsViewError from '@/components/panel/views/annotations/AnnotationsViewError.tsx'
import Loading from '@/components/ui/loading.tsx'
import { usePanel } from '@/contexts/PanelContext.tsx'
import { AnnotationsProvider, useAnnotations } from '@/contexts/AnnotationsContext.tsx'
import { annotationsView } from '@/utils/panel-views.ts'
import ChildAnnotationColumn from '@/components/panel/views/annotations/aligned/ChildAnnotationColumn.tsx'

const AnnotationsLoadingOverlay: FC = () => {
  const { alignmentLoading } = useAnnotations()
  const { annotationsLoading } = usePanel()

  if (!annotationsLoading && !alignmentLoading) return null

  return (
    <div data-cy="annotations-loading" className="absolute z-10 bg-background left-0 top-0 w-full h-full">
      <Loading />
    </div>
  )
}

const AnnotationsView: FC = () => {
  const { panelState } = usePanel()
  const itemId = panelState.item?.id
  // without its header (showHeader false) the view has no filters, mode toggle or count - the list starts at
  // the top of the view, the aligned cards make up for it starting higher than the texts (see getAlignedTop)
  const showHeader = annotationsView(panelState.panelViews)?.showHeader ?? true

  return (
    <div className="relative flex flex-col h-full border-l border-border" data-annotations-view>
      <ErrorBoundary FallbackComponent={AnnotationsViewError} resetKeys={[itemId]}>
        <AnnotationsProvider>
          {/* the header spans the list and the column of a chosen child annotation right of it */}
          { showHeader && <AnnotationsViewHeader /> }
          {/* the loading overlay covers the content only - the header stays, like in the text and image views */}
          <div className="relative flex min-h-0 flex-1">
            <AnnotationsViewContent />
            <ChildAnnotationColumn />
            <AnnotationsLoadingOverlay />
          </div>
        </AnnotationsProvider>
      </ErrorBoundary>
    </div>
  )
}

export default AnnotationsView
