# TIDO

A viewer for TextAPI resources. It shows the items of collections and manifests side by side in panels, each panel showing one item through one or more views.

## Language

### Panels and views

**Panel**:
A column of the viewer that shows one item at a time through its views and can navigate to other items. Its views come from the configuration (its own views, else the global ones), a bookmark or the defaults, and can grow while it is open by appended views. It can show no view at all on an item.

**Panel view**:
A view of a panel as the project configures it: text, image or annotations, a label, the content types it may offer, and its configured content type.
_Avoid_: view config, views config

**Annotations view**:
The view showing the annotations of the item. It sits where the panel views configure it, like any other view, and only the first one counts. A panel without one has no annotations: they are not loaded, highlighted or listed. Whether the panel shows its annotations is the visibility of this view, like any other view: hidden unless configured visible, then switched by the user, a selected annotation or a cross-reference, and kept across items and in the bookmark. It never counts as the last open view of a panel.
_Avoid_: sidebar, showSidebar, annotations panel

**View state**:
A panel view as it is shown on the current item: its offered content types, its active content type and whether it is visible.
_Avoid_: resolved view, panel view (for the shown one)

**Pane**:
The place a view gets in the layout of its panel: one of the resizable columns side by side, with its position, width and whether it is shown. A pane is layout only - the view is the content, which exists independently of a pane and is put into one when the panel lays its views out. Widths, resizing and the order side by side belong to panes; a header, a scroll container, content types and annotations belong to views.
_Avoid_: pane (for the content of a view, its header or its scroll container), view (for the place in the layout)

**View key**:
The stable identity of a view within its panel: its position among the configured panel views, continued for appended views. Survives item navigation and bookmarks.
_Avoid_: view index (when identity is meant), label

**Omitted view**:
A view the panel does not show on the current item, because it has nothing to show there and its kind is one the panel hides when empty. It comes back on the next item it has something to show for, with what was changed on it.
_Avoid_: hidden view (that is one the user switched off), empty view

**Appended view**:
A text view a panel gains while open, from synopsis or cross-reference, without a matching panel view. It stays with the panel across items.
_Avoid_: synced view, extra view

### Content types

**Content type**:
The kind of text a content of an item holds (e.g. transcription, edited), taken from its `type` parameter.

**Configured content type**:
The content type the project sets as default for a text view. Only the project's configuration sets it.
_Avoid_: default type, initial type

**Preferred content type**:
The last deliberate choice of a content type for a text view: the user's toggle, a cross-reference, a synopsis selection or a restored bookmark. Kept on items that do not offer it; never set by a fallback.
_Avoid_: selected type, chosen type

**Active content type**:
The content type a text view shows on the current item: the preferred one if offered, else the configured one if offered, else the first one offered.
_Avoid_: current type, selected type

**Text source**:
The content a text view shows on the current item, identified by its URL, together with the view it belongs to and whether that view is visible.
_Avoid_: content url (when the view matters), witness (outside synopsis)

**Bookmark**:
The state of all panels serialised into the URL: item, selected annotation and, per view key, its visibility and preferred content type. The key is `activeContentType` for compatibility, but its value is the preference. It overrides the views of the panel configuration when loaded.
_Avoid_: content state (for the concept), permalink

### Aligned annotations

**Aligned column**:
The annotations view in aligned mode: one entry per annotation of the panel's visible texts, gathered into aligned items, each standing at the height its target has on screen, read against the leading text.
_Avoid_: sidebar, aligned sidebar

**Leading text**:
The text the aligned column is read against: the one the user scrolled last, or the one a selection made it follow. The column takes its scroll position; the other texts scroll on their own.
_Avoid_: main text, active text

**Shift**:
How far a text is scrolled past the leading text. The entries of a text stand moved by its shift, so they stay at their targets on screen. When a text comes to rest with another shift, or another text leads, the column groups anew; texts scrolling together change nothing.
_Avoid_: offset

**Aligned item**:
What the aligned column shows at a place: a single annotation at its target, or a group. Aligned items never overlap. Always qualified - a bare "item" is the TextAPI item of the panel.
_Avoid_: item (alone), slot, card

**Entry**:
One annotation of the aligned column with the position of its target. An aligned item holds one entry, a group several.

**Group**:
An aligned item holding the entries whose own place was taken by the aligned item above them. It is as tall as a single entry and shows as a stack. It covers only the targets within its own height, so a dense passage becomes several groups.
_Avoid_: cluster, stack

**Detail overlay**:
What opening an aligned item shows: one at a time, laid over the aligned item it was opened from, with the body of a single annotation or the annotations of a group as rows. It moves with its aligned item and sticks to the edge of the view while that is scrolled away. Selecting an annotation opens the detail overlay of its aligned item; closing the overlay takes the selection away. It keeps the members it was opened with when the column regroups.
_Avoid_: card, workbench, popover, dialog

**Row**:
An annotation of a group listed in its detail overlay. One row shows its body at a time.

**Selected annotation** (aligned):
What the detail overlay shows deepest down: the child annotation open in the child annotation column, else the open row, else the single annotation of the overlay. Opening a group selects nothing - a selection hanging off one of its members stays, with its row open - and collapsing a row, Escape or a second click on the target takes the selection back one level at a time. The selection leads the text it stands in; a child annotation stands in the text of its parent annotation. Only the selection goes into the bookmark, not the detail overlay.
_Avoid_: marked, active (for the open row)

**Annotation body**:
The text of an annotation, as the detail overlay and the child annotation column show it. A long body is cut short and can be shown in full.
_Avoid_: note, content

**Linking annotation**:
An annotation with the motivation `linking`, alone or beside others, pointing at a resource outside the text. Its body shows as text only - its body text, else its description, else the URL - and its link opens through the link action. It keeps its type; a variant that is linking shows as a variant.
_Avoid_: link annotation, reference (that is an annotation type)

**Link action**:
The button beside the type of a linking annotation that opens its link in a new tab - in the list, the aligned column, its rows and the popover. Only an http(s) link gets one. Opening it does not select the annotation. A linking tooltip has none: the whole tooltip item is the link.
_Avoid_: external link button, link item

**Child annotation**:
An annotation of an annotation: it has the same data as any annotation, and its target lies in the annotation it hangs off (its parent). There is one level of child annotations in the aligned column.
_Avoid_: sub-annotation, nested annotation (in aligned mode), note

**Child annotation column**:
The column right of the aligned column, in the annotations view, showing the child annotation chosen below the open row: the way to it and its body. The column lists no child annotations of its own, and the parent annotation stands in the detail overlay next to it. The annotations view grows by its width, taken from the texts as far as they keep their minimum width; the rest it takes from the aligned column, laid over it.
_Avoid_: sub-annotation column, child annotation columns, levels
