import { FC, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'
import { useChildAnnotationColumn } from '@/contexts/ChildAnnotationColumnContext.tsx'
import { getAnnotationTargets } from '@/utils/annotation-data.ts'
import { getSelectorValue } from '@/utils/annotations.ts'
import { observeWithChildren, queryTargetElements, scrollProgrammatically } from '@/utils/dom.ts'
import { getChildAnnotationColumnGrowth, MIN_TEXT_WIDTH, CHILD_ANNOTATION_COLUMN_WIDTH } from '@/utils/child-annotation-column.ts'
import AnnotationBody from '@/components/panel/views/annotations/aligned/AnnotationBody.tsx'
import { getAnnotationSummary, getAnnotationTitle } from '@/utils/annotation-labels.ts'
import { useTypeLabel } from '@/components/panel/views/annotations/useAnnotationLabels.ts'
import { onEscapeKey } from '@/components/panel/views/annotations/aligned/keyboard.ts'

// How long the texts are kept in place after the column changes its width - long enough for the pane layout
// to follow and the texts to re-wrap.
const KEEP_TEXTS_IN_PLACE_MS = 500

// What keeps a text in place while the column changes its width: an element of it and where that
// stands on screen.
interface Anchor {
  container: HTMLElement
  el: Element
  top: number
}

function captureAnchors(row: HTMLElement | null, model: ChildAnnotationColumnModel | null): Anchor[] {
  if (!row) return []
  const root = model ? model.annotationsById.get(model.rootId) : null
  const rootSelector = root ? getSelectorValue(getAnnotationTargets(root)[0]) : null

  return Array.from(row.querySelectorAll('[data-text-container]')).flatMap((node) => {
    const container = node as HTMLElement
    if (container.offsetWidth === 0) return []
    const containerTop = container.getBoundingClientRect().top

    // The annotation of the aligned column in its own text, else the topmost target still on screen.
    let el: Element | null = null
    if (rootSelector && container.getAttribute('data-content-url') === model.rootContentUrl) {
      el = queryTargetElements(container, rootSelector)[0] ?? null
    }
    if (!el) {
      el = Array.from(container.querySelectorAll('[data-annotation-ids]'))
        .find((target) => target.getBoundingClientRect().bottom > containerTop) ?? null
    }
    return el ? [{ container, el, top: el.getBoundingClientRect().top }] : []
  })
}

// The way from the annotation of the aligned column to the open child annotation.
const Path: FC<{ model: ChildAnnotationColumnModel }> = ({ model }) => {
  const { t } = useTranslation()
  const getTypeLabel = useTypeLabel()
  const label = (id: string) => {
    const annotation = model.annotationsById.get(id)
    return annotation ? getAnnotationTitle(getTypeLabel(annotation), getAnnotationSummary(annotation)) : id
  }

  return <nav aria-label={t('path')} className="min-w-0 flex-1">
    <ol className="flex min-w-0 items-center gap-1 text-xs">
      <li title={label(model.rootId)} className="min-w-0 shrink truncate text-muted-foreground">{label(model.rootId)}</li>
      <li aria-current="location" title={label(model.childId)} className="flex min-w-0 shrink-[2] items-center gap-1 font-medium">
        <span aria-hidden className="font-normal text-muted-foreground">›</span>
        <span className="truncate">{label(model.childId)}</span>
      </li>
    </ol>
  </nav>
}

// The column of the child annotation open in the detail overlay: right of the aligned annotations list, in the
// annotations view, showing its body - there is one level of child annotations, so it lists none of its own.
// The annotations pane grows by its width, which it takes from the texts as far as they keep their minimum
// width - the rest the column takes from the list, laid over it. The texts keep their place on screen while
// their width changes.
const ChildAnnotationColumn: FC = () => {
  const { t } = useTranslation()
  const { model, layout } = useChildAnnotationColumn()
  // the width of the row and how many texts it shows
  const [rowSize, setRowSize] = useState({ width: 0, texts: 0 })
  const rowRef = layout?.rowRef

  useEffect(() => {
    const row = rowRef?.current
    if (!row) return
    const measure = () => {
      const texts = Array.from(row.querySelectorAll('[data-text-container]')).filter((el) => (el as HTMLElement).offsetWidth > 0).length
      setRowSize((prev) => prev.width === row.clientWidth && prev.texts === texts ? prev : { width: row.clientWidth, texts })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(row)
    measure()
    return () => observer.disconnect()
  }, [rowRef])

  const open = !!model
  // the row holds the texts and the annotations pane, so its width does not change when the column does
  const available = rowSize.width - (layout?.reservedWidth ?? 0) - Math.max(1, rowSize.texts) * MIN_TEXT_WIDTH
  const growth = open ? getChildAnnotationColumnGrowth(available) : 0

  // A change of width moves the text under the reader's eyes - so before it lands, every text notes
  // an element and where it stands, and is scrolled back to that afterwards. The anchors are taken
  // while rendering on purpose: it is the last moment the texts still stand where the reader saw
  // them, before the commit puts the column in. Taken once per change, so a render that is thrown
  // away and repeated finds them taken already.
  const currentGrowth = useRef(0)
  // the model of the column while it was open - a closing column keeps its text in place too
  const lastModel = useRef(model)
  const anchors = useRef<Anchor[] | null>(null)
  if (growth !== currentGrowth.current && anchors.current === null) {
    anchors.current = captureAnchors(rowRef?.current ?? null, model ?? lastModel.current)
  }

  useEffect(() => {
    if (model) lastModel.current = model
  }, [model])

  useLayoutEffect(() => {
    currentGrowth.current = growth
    layout?.onWidthChange(growth)
    const anchorsToRestore = anchors.current
    anchors.current = null
    if (!anchorsToRestore || anchorsToRestore.length === 0) return

    const restore = () => anchorsToRestore.forEach(({ container, el, top }) => {
      const delta = el.getBoundingClientRect().top - top
      if (Math.abs(delta) < 1) return
      scrollProgrammatically(container, container.scrollTop + delta, 'instant')
    })

    // The texts take their new width only once the pane layout has followed - a frame or two
    // later - and their content re-wraps after that. Each of these steps is caught here, for as
    // long as the change takes.
    const observer = new ResizeObserver(restore)
    anchorsToRestore.forEach(({ container }) => observeWithChildren(observer, container))
    restore()
    const timeout = window.setTimeout(() => observer.disconnect(), KEEP_TEXTS_IN_PLACE_MS)

    return () => {
      window.clearTimeout(timeout)
      observer.disconnect()
    }
  }, [growth])

  // gone with the annotations view - the pane takes no room for the column any more. The layout of
  // the last render reports it, not the one the column was mounted with.
  const layoutRef = useRef(layout)
  useEffect(() => {
    layoutRef.current = layout
  }, [layout])
  useEffect(() => () => layoutRef.current?.onWidthChange(0), [])

  if (!open) return null

  const child = model.annotationsById.get(model.childId)

  return <div className="relative h-full shrink-0" style={{ width: growth }}>
    <section
      data-child-annotation-column
      aria-label={t('child_annotation_column')}
      onKeyDown={onEscapeKey(model.escape)}
      className="absolute inset-y-0 right-0 z-20 flex flex-col border-l border-border bg-background"
      style={{ width: CHILD_ANNOTATION_COLUMN_WIDTH }}
    >
      <div className="flex items-center gap-1 border-b border-border px-3 py-1.5">
        <Path model={model} />
        <Button
          size="iconSm"
          variant="ghost"
          className="shrink-0"
          aria-label={t('close_column')}
          data-cy="column-close"
          onClick={model.close}
        >
          <X />
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
        <button type="button" data-cy="column-show-in-text" onClick={model.showInText} className="self-start text-xs font-medium text-primary hover:underline cursor-pointer">
          {t('show_in_text')}
        </button>
        {child && <div data-cy="column-body">
          <AnnotationBody annotation={child} />
        </div>}
      </div>
    </section>
  </div>
}

export default ChildAnnotationColumn
