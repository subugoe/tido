// The column a chosen child annotation opens in, right of the aligned annotations list and part of the annotations
// view. A plain function, so how much room the column takes can be followed without the components.

export const CHILD_ANNOTATION_COLUMN_WIDTH = 300
// the narrowest a text gets while the column is open, as far as the room allows
export const MIN_TEXT_WIDTH = 240

// How much wider the annotations pane gets for the column, given the room left once every text keeps its minimum
// width: the full width of the column as far as there is room for it. What is missing the column takes from the
// list, laying itself over it.
export function getChildAnnotationColumnGrowth(available: number): number {
  return Math.max(0, Math.min(CHILD_ANNOTATION_COLUMN_WIDTH, Math.floor(available)))
}
