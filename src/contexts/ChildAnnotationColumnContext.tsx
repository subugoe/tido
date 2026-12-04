import { createContext, ReactNode, RefObject, useContext, useMemo, useState } from 'react'

// What the panel tells the column about the room around it. The column takes its width from the texts, so the
// panel lays the annotations pane out anew by the width it reports.
interface ChildAnnotationColumnLayout {
  // the row holding the texts and the annotations pane - what the room for the column is measured on
  rowRef: RefObject<HTMLElement>
  // the room in that row the annotations list keeps for itself
  reservedWidth: number
  // how much wider the annotations pane gets for the column
  onWidthChange: (width: number) => void
}

interface State {
  model: ChildAnnotationColumnModel | null
  setModel: (model: ChildAnnotationColumnModel | null) => void
  layout: ChildAnnotationColumnLayout | null
}

const ChildAnnotationColumnContext = createContext<State>({ model: null, setModel: () => {}, layout: null })

export const ChildAnnotationColumnProvider = ({ children, layout }: { children: ReactNode, layout: ChildAnnotationColumnLayout }) => {
  const [model, setModel] = useState<ChildAnnotationColumnModel | null>(null)
  const { rowRef, reservedWidth, onWidthChange } = layout
  const value = useMemo(() => ({ model, setModel, layout: { rowRef, reservedWidth, onWidthChange } }), [model, rowRef, reservedWidth, onWidthChange])

  return <ChildAnnotationColumnContext.Provider value={value}>
    {children}
  </ChildAnnotationColumnContext.Provider>
}

export const useChildAnnotationColumn = () => useContext(ChildAnnotationColumnContext)
