import React, { FC } from 'react'

import { usePanel } from '@/contexts/PanelContext.tsx'
import { CustomError, logError } from '@/utils/custom-error.ts'

import { createNewPanel } from '@/utils/panel.ts'
import { configureViews, findContentByType, getContentTypes, resolveViews, showAnnotations, showContent, viewsShowingContent } from '@/utils/panel-views.ts'
import { onScrolledIntoView, waitForElementInDom } from '@/utils/dom.ts'

import Content from '@/components/panel/views/annotations/popover/cross-ref/Content.tsx'
import Loading from '@/components/ui/loading.tsx'
import { useConfig } from '@/contexts/ConfigContext.tsx'
import { useDataStore } from '@/store/DataStore.tsx'
import { usePanelStore } from '@/store/PanelStore.tsx'
import { addCrossReferencedElStyle, removeCrossReferencedElStyle } from '@/utils/text.ts'
import { CROSS_REF_REL_STYLE_DURATION } from '@/utils/constants.ts'
import { PanelView } from '@/types'

// How long the new panel is given to lay out its views before the referenced element is shown.
const NEW_PANEL_SETTLE_MS = 700

// Calls back with the panel element once the selector matches in the panel - after the panel had
// time to lay out its views.
function whenSettledInPanel(panelId: string, selector: string, callback: (panelEl: Element) => void) {
  waitForElementInDom(`#${panelId}`, selector, (panelEl: Element) => {
    setTimeout(() => callback(panelEl), NEW_PANEL_SETTLE_MS)
  })
}

interface Props {
  crossRefInfo: CrossRefInfo,
  error: CustomError,
  loading: boolean,
  onSelect: () => void,
}

const CrossRefLink: FC<Props> = ({ crossRefInfo, error, loading, onSelect }) => {

  const config = useConfig()
  const { updatePanel, panelId, usePanelTranslation, panelState } = usePanel()
  const { t } = usePanelTranslation()
  const isDifferentItem = crossRefInfo?.item !== panelState.item?.id
  // the referenced content type is only worth naming when the referenced item has more than one
  const namesContentType = !!crossRefInfo?.contentType && getContentTypes(crossRefInfo.refItemData?.contents ?? []).length > 1

  function openInThisPanel(e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation()
    onSelect()
    navigate(crossRefInfo, 'update', panelId)
  }

  function openInNewPanel(e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation()
    onSelect()
    navigate(crossRefInfo, 'new', panelId)
  }

  async function navigate(crossRefInfo: CrossRefInfo, action: string, panelId?: string) {
    let newPanelId = panelId
    const contentType = crossRefInfo?.contentType

    // The panel shows the content that contains the cross ref target (see showContent): the referenced item
    // is resolved with the views of the panel first, so that content is looked for among them.

    try {
      const refManifest = await useDataStore.getState().initManifest(crossRefInfo.manifest)
      const refItem = await useDataStore.getState().initItem(crossRefInfo.item)

      const contentUrl = findContentByType(refItem.contents, contentType)?.id

      // A referenced annotation opens the annotations; without one they stay as they are - as configured
      // in a new panel, as the user left them in an updated one
      const showAnnotationsOf = <T extends PanelView>(views: T[]): T[] =>
        crossRefInfo.selectedAnnotation ? showAnnotations(views, true) : views

      if (action === 'new') {
        newPanelId = crypto.randomUUID()
        const views = viewsShowingContent(configureViews(config), refItem, contentUrl)
        await createNewPanel(crossRefInfo.collection, refManifest, refItem, newPanelId, {
          views: showAnnotationsOf(views),
        })
      } else if (action === 'update') {
        // The panel config stays as it is, the panel only goes to the referenced item and shows its content
        const views = resolveViews({ ...configureViews(config, panelState.config), item: refItem, previous: panelState.panelViews })
        updatePanel({
          config: {
            ...panelState.config,
            collection: crossRefInfo.collection,
            manifest: crossRefInfo.manifest,
            item: crossRefInfo.item,
            selectedAnnotationId: null,
            highlightedAnnotation: null,
          },
          panelViews: showAnnotationsOf(contentUrl ? showContent(views, refItem, contentUrl) : views),
        })
      }

      // The referenced element gets its style for a moment once it is on screen and the scrolling has
      // stopped - the same for a text part and an annotation, whichever scroll brings it there. Added only
      // then, since selecting the annotation re-renders it, and React rewriting its className would drop
      // a class added before.
      const highlightWhenOnScreen = (refEl: HTMLElement, panelEl: Element) => onScrolledIntoView(refEl, panelEl, () => {
        addCrossReferencedElStyle(refEl)
        setTimeout(() => removeCrossReferencedElStyle(refEl), CROSS_REF_REL_STYLE_DURATION)
      })

      if (!Object.hasOwn(crossRefInfo, 'selectedAnnotation')) {
        whenSettledInPanel(newPanelId, crossRefInfo.selector, (panelEl: Element) => {
          const refEl = panelEl.querySelector(crossRefInfo.selector) as HTMLElement
          if (!refEl) return
          highlightWhenOnScreen(refEl, panelEl)
          refEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
        })
        return
      }

      const annotationId = crossRefInfo.selectedAnnotation.annotation.id
      whenSettledInPanel(newPanelId, `[data-annotation="${annotationId}"]`, (panelEl: Element) => {
        // Selecting the annotation already scrolls it into view and then aligns the text to it, so
        // scrolling here as well would race that alignment.
        usePanelStore.getState().updatePanel(newPanelId, { selectedAnnotation: crossRefInfo.selectedAnnotation })
        // The list shows the annotation as its card. The aligned list may only have it as a hidden
        // member of a group: there it shows as its row in the detail overlay the selection opens.
        const shownSelector = panelEl.querySelector('[data-aligned-list]')
          ? `[data-detail-overlay] [data-annotation-row="${annotationId}"]`
          : `[data-annotation="${annotationId}"]`
        waitForElementInDom(`#${newPanelId}`, shownSelector, (panelEl: Element) => {
          highlightWhenOnScreen(panelEl.querySelector(shownSelector) as HTMLElement, panelEl)
        })
      })
    } catch (e) {
      logError(e, t)
    }
  }


  return <div className="text-wrap rounded-lg relative">
    <Content
      error={error}
      itemLabel={crossRefInfo?.itemLabel}
      manifestLabel={crossRefInfo?.manifestLabel}
      contentType={namesContentType ? crossRefInfo.contentType : undefined}
      actionLabelThisPanel={isDifferentItem ? t('open_in_this_panel') : t('jump_to')}
      actionNewPanel={openInNewPanel}
      actionThisPanel={openInThisPanel}
    />
    {loading && <div className="absolute z-10 bg-background left-0 top-0 w-full h-full">
      <Loading />
    </div>}
  </div>
}

export default CrossRefLink
