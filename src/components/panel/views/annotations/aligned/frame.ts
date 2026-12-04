// How the aligned items, the detail overlay and its rows frame an annotation.

// The look of a selected annotation: a 2px frame, drawn over the border so the element keeps its size.
export const SELECTED_FRAME_CLASS = 'border-primary outline-2 -outline-offset-2 outline-primary'

// The frame of an annotation: the selected frame, else the 1px border of a hover, else its idle border.
export function getFrameClass(selected: boolean, hovered: boolean, idleClass: string): string {
  if (selected) return SELECTED_FRAME_CLASS
  if (hovered) return 'border-primary'
  return idleClass
}
