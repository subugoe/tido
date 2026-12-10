 # TIDO

Text vIewer for Digital Objects. A highly configurable client for the [TextAPI](https://subugoe.pages.gwdg.de/emo/text-api/) and [DTS](https://dtsapi.org) to display texts, annotations and images (see [Supported APIs](#supported-apis)).

## Demo

Please visit our [demo page](https://subugoe.github.io/tido/) where you can run TIDO with your own TextAPI endpoint
and also view our production examples.


## Overview

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [Features](#features)
- [Supported APIs](#supported-apis)
- [Getting Started](#getting-started)
  - [Get the Viewer](#get-the-viewer)
    - [Installation](#installation)
  - [Integration](#integration)
    - [Embedded Bundle](#embedded-bundle)
    - [React](#react)
- [Configuration](#configuration)
  - [The Keys in Detail](#the-keys-in-detail)
  - [Panel Views](#panel-views)
  - [Annotations](#annotations)
    - [Types](#types)
    - [Filters](#filters)
    - [AnnotationsMode](#annotationsmode)
  - [Translations](#translations)
    - [Collection Namespaces](#collection-namespaces)
- [Bookmarking](#bookmarking)
  - [How it works](#how-it-works)
  - [Working with the state object](#working-with-the-state-object)
  - [Encoding/Decoding](#encodingdecoding)
  - [Creating the share URL programmatically](#creating-the-share-url-programmatically)
- [Text Sanitization](#text-sanitization)
  - [Forbidden Tags](#forbidden-tags)
  - [Allowed Attributes](#allowed-attributes)
- [Getting Started (Developers)](#getting-started-developers)
  - [Prerequisites](#prerequisites)
  - [Install](#install)
    - [Set up `nvm` and the recent stable version of `node.js`](#set-up-nvm-and-the-recent-stable-version-of-nodejs)
    - [Clone the Repository](#clone-the-repository)
    - [Get the Dependencies](#get-the-dependencies)
  - [Build](#build)
  - [Local Development](#local-development)
    - [Serve Development Build](#serve-development-build)
    - [Preview Production Build with examples](#preview-production-build-with-examples)
    - [Start Mock API](#start-mock-api)
  - [Testing](#testing)
    - [Quick Test Run](#quick-test-run)
    - [Testing In Detail](#testing-in-detail)
    - [Unit Tests](#unit-tests)
  - [Linting](#linting)
  - [Generate TextAPI support table](#generate-textapi-support-table)
- [API Support](#api-support)
  - [TextAPI](#textapi)
  - [Annotation API](#annotation-api)
  - [IIIF Image API](#iiif-image-api)
  - [DTS](#dts)
- [Contributing](#contributing)
- [Versioning](#versioning)
- [Authors](#authors)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->


## Features

- **Multi-Panel Viewer**: Open and compare multiple texts side-by-side in resizable panels
- **Text Viewing**: Render transcriptions, editions, and translations with content type switching
- **Image Viewing**: Deep-zoom image viewer with IIIF support via OpenSeadragon
- **Annotations**: Interactive annotations view with highlighting, filtering, and aligned/list display modes
- **Synoptical Comparison**: Sync and align corresponding text passages across panels for witness comparison
- **Library & Navigation**: Global collection tree for browsing and opening items, manifests, and collections
- **Sharing & Bookmarking**: Save and share the current view state via a URL-encoded link
- **Internationalization**: Built-in English and German with customizable translations per collection
- **Theming**: Light, dark, and system themes with custom primary color
- **Highly Configurable**: Tailor panels, views, annotations, and UI visibility through a JSON config

For a full list of options, see [Configuration](#configuration).

## Supported APIs

TIDO loads all data from web APIs at runtime. It recognizes the API of a response on its own, so TextAPI and DTS
sources can be mixed in one instance.

| API | Version | Used for | Required |
|---|---|---|---|
| [TextAPI](https://subugoe.pages.gwdg.de/emo/text-api/) | 2.0.0 | Collections, manifests, items, texts, image references | Yes, or DTS |
| [Annotation API](https://editions.sub.uni-goettingen.de/annotationapi-specs/0.1.0/schema.json) | 0.1.0 | Annotations and variants of a TextAPI item | No |
| [IIIF Image API](https://iiif.io/api/image/3.0/) | 2.x, 3.0 | Deep-zoom images | No |
| [DTS](https://dtsapi.org) | 1.0 | Collections and documents (basic support) | Yes, or TextAPI |

Details for each API are in [API Support](#api-support).

## Getting Started

TIDO is provided as **npm package**. Please follow the steps below to include it for production:

### Get the Viewer

#### Installation

```bash
npm i tido@next
```

### Integration
You can use the app in different scenarios, either as embedded bundle or as a React library.

#### Embedded Bundle

1. Add these two files to your application: `tido.min.js` and `tido.min.css`.

HTML:

```html
<link href="/node_modules/tido/dist/tido.min.css" rel="stylesheet">
<script src="/node_modules/tido/dist/tido.min.js"></script>
```

or JS:

```js
import 'tido/dist/tido.min.js'
import 'tido/dist/tido.min.css'
```

2. Add a container element to your application where TIDO can mount onto.
Please make sure that this element has your desired dimensions and position.

```html
<style>
  #app {
    height: 100vh;
    width: 100%;
  }
</style>

<div id="app"></div>
```

3. Create a new TIDO instance and provide optionally your TIDO configuration:

```html
<script>
  const tido = new Tido({
    rootCollections: ['https://example.com/textapi/collection.json']
  });
</script>
```

#### React
Use TIDO directly inside your React application (e.g., SPA or Next.js) as a component:

```jsx
import { Tido } from 'tido'
import 'tido/dist/tido.min.css'

export default function TidoPage() {

  return <div className="container">
    <Tido config={} />
  </div>
}
```

Below you can find a [detailed explanation](#the-keys-in-detail) of the configuration object.

## Configuration

You can fully customize the viewer's behaviour by providing a configuration object to the TIDO instance.
First of all, there should be set either a `collection` or a `manifest` value.

By default, TIDO will render 5 panels displaying sequence tree, metadata, image, text content and annotation views.

There are options to

- add/remove multiple panels
- freely combine view components in panels
- show/hide header features
- change the color scheme
- and more ...

**Example configuration:**

<details>
<summary>Click to open</summary>

```html
<script id="tido-config" type="application/json">
  {
    "allowNewCollections": false,
    "defaultPanelMode": "split",
    "lang": "de",
    "panels": [
      {
        "collection": "https://textapi.dev.vierwachen.d.sub.uni-goettingen.de/api/4w/collections/transcriptions"
      }
    ],
    "theme": {
      "primaryColor": "#1E40AF"
    },
    "rootCollections": [
      "https://textapi.dev.vierwachen.sub.uni-goettingen.de/api/4w/collection.json"
    ],
    "translations": {
      "de": {
        "accurate": "Handschriftengetreu",
        "simplified": "Vereinfacht"
      }
    },
    "title": "Vier Wachen Edition"
  }
</script>
```
</details>

### The Keys in Detail

#### General

---

##### `allowNewCollections`

- **Type:** Boolean
- **Default:** `true`

Toggles the ability to add new collections to the app through a user input.

---

##### `annotations`

- **Type:** AnnotationsConfig
- **Default:** `{}`

Configures the display of annotations and their filtering options. See [annotations](#annotations) chapter.

---

##### `annotations.defaultMode`

- **Type:** String
- **Default:** `aligned`

An annotations mode toggle is shown. Initial selected mode is `aligned` mode.

---

##### `annotations.disableHighlighting`

- **Type:** String[]

Annotation types whose targets are rendered without the base grey highlight and the nested target border. Clicking such a target still opens its annotation, and hover and selection feedback stay active.

---

##### `annotations.disableSynopsisSelection`

- **Type:** Boolean

When `true`, disables synopsis selection on sync target click and hides the synopsis section in the annotation popover. Sync targets still display their base annotation but no synopsis connection is established.

---

##### `annotations.filters`

- **Type:** AnnotationFiltersConfig

Defines a nested object of filter options.

---

##### `annotations.filters.items`

- **Type:** FilterNode[]

Array of filter nodes defining the hierarchical filter tree structure.

---

##### `annotations.filters.items[i].items`

- **Type:** FilterNode[]

Child filter nodes for nested filtering.

---

##### `annotations.filters.items[i].label`

- **Type:** String

Label to display for a filter node.

---

##### `annotations.filters.items[i].types`

- **Type:** String[] | VariantType[]

Array of annotation type identifiers that a filter node controls. Can be plain strings (e.g., `"person"`, `"place"`) or variant witness objects (e.g., `{ Variant: "witness_id" }`).

---

##### `annotations.filters.rootSelectionRule`

- **Type:** String
- **Default:** `multiple`

Controls the overall behavior and layout of the filter UI. Allowed values: `multiple` or `single`. When set to `single`, a tab bar is rendered for root-level nodes.

---

##### `annotations.filters.selectedIndex`

- **Type:** Number

Index of the initially selected filter node in the filter tree. Only applies when `rootSelectionRule` is set to `single`.

---

##### `annotations.singleMode`

- **Type:** String

Specifies only one annotations mode, which can be either `aligned` or `list`.

---

##### `annotations.tooltipTypes`

- **Type:** String[]

Annotation types to display as a tooltip when clicked instead of in the annotations view. These types will be excluded from the filters.

---

##### `annotations.types`

- **Type:** AnnotationTypeConfigMap

A map of config objects for annotation types. This is used to display custom labels and icons in annotation items.

---

##### `annotations.types[i].label`

- **Type:** String

Custom label to display for an annotation type.

---

##### `container`

- **Type:** String
- **Default:** `#app`

Specifies the CSS selector where we should append the TIDO app to.

---

##### `hideEmptyViews`

- **Type:** (`image` | `text`)[]
- **Default:** `["image", "text"]`

The kinds of views a panel leaves out on an item they have nothing to show for: an image view on an item without images (no `images` key, an empty `images` array or an image without `id`), a text view on an item offering none of its `contentTypes`. This is evaluated again on every item navigation, and a view left out on one item comes back on the next item it has something to show for. When every view of a panel is left out, the panel shows that there is nothing to show on this item. Kinds not listed keep their views: an image view shows a "No image available" empty state, a text view a notice about the missing content types. Can be overridden per panel with `panels[i].hideEmptyViews`.

---

##### `lang`

- **Type:** String (ISO 639-1 language code)
- **Default:** `en`

Specifies the current active language of the app. See [translations](#translations) chapter.

---

##### `panels`

- **Type:** PanelConfig[]
- **Default:** `[]`

Defines an array of panel objects. The panels will appear in the same order.

---

##### `panels[i].collection`

- **Type:** String

TextAPI collection URL or DTS collection endpoint URL (see [DTS](#dts)).

---

##### `panels[i].hideEmptyViews`

- **Type:** (`image` | `text`)[]

Overrides the global `hideEmptyViews` config for this specific panel.

---

##### `panels[i].item`

- **Type:** String

TextAPI item URL. If not specified, the first item of the collection will be used. For DTS sources this key is usually left out (see [DTS](#dts)).

---

##### `panels[i].manifest`

- **Type:** String

TextAPI manifest URL or the collection endpoint URL of a DTS resource. If not specified, the first manifest of the collection will be used.

---

##### `panels[i].selectedAnnotation`

- **Type:** String

Specifies the ID of a specific annotation to select/display when the panel loads.

---

##### `panels[i].showSynopsisNavigation`

- **Type:** Boolean
- **Default:** *(root-level `showSynopsisNavigation`)*

Controls whether the Sync Target Navigation is rendered for this panel, overriding the root-level `showSynopsisNavigation`. Set to `false` to hide it - the panel's sync targets remain clickable, only the navigation UI is not rendered.

---

##### `panels[i].showViewportWidth`

- **Type:** Boolean
- **Default:** `false`

Lets the panel open at the full width of the viewport. Panels without this option share the width among themselves as usual. The annotations are shown inside the panel, so opening them does not change its width.

---

##### `panels[i].viewsWidthRatio`

- **Type:** Number[]

Sets the width of each text and image view relative to the others, with one value per text or image view of the panel - the annotations view counts for none. With `[1, 3]` the first view takes 1/4 and the second 3/4 of the panel width. The annotations view opens at its last width and the text and image views share the rest. The ratio is kept when navigating to another item. When a view is hidden, the visible views share the width by their ratios. If the number of values does not match the number of views, or a value is not a positive number, the views get equal widths.

---

##### `panels[i].views`

- **Type:** PanelViewConfig[]

Overrides the global `panelViews` config for this specific panel. When given, the panel uses these views only - nothing of the global `panelViews` is taken over.

---

##### `panelViews`

- **Type:** PanelViewConfig[]
- **Default:** `[{label: "Image", view: "image"}, {label: "Text", view: "text", showContentTypesToggle: true}, {label: "Annotations", view: "annotations"}]`

Configures an initial distribution of views inside each panel. The defined views here can then be toggled on/off with the view toggles in the panel header. See [Panel Views](#panel-views) chapter.

The annotations are a view too (`view: "annotations"`): its position, label and width ratio are configured like those of any other view. A panel shows annotations only when its views include one - without an annotations view the annotations of its items are not loaded, highlighted or listed. Only the first annotations view counts.

> **Breaking change in 5.0:** annotations used to be shown for every panel, in a sidebar switched by `panels[i].showSidebar`. If you configure your own `panelViews` or `panels[i].views`, add `{ "view": "annotations" }` to them to keep the annotations. `panels[i].showSidebar` is no longer supported: set `visible` on the annotations view instead. A panel config that still sets it is migrated - the panel gets an annotations view with that visibility - and the option is reported as a config error. A second annotations view is reported as well and ignored.

Which of the views are shown on an item is decided by `hideEmptyViews`: by default an image view is left out on items without images and a text view on items offering none of its content types.

---

##### `panelViews[i].activeContentType`

- **Type:** String

Specifies which content type should be active/selected by default for this view. Use with `contentTypes` to set the default selection.

---

##### `panelViews[i].contentTypes`

- **Type:** String[]

Specifies a list of TextAPI content type identifiers. If multiple are given, a content type toggle with a dropdown selection will be shown. Users can then switch the respective content type within a split pane.

---

##### `panelViews[i].label`

- **Type:** String
- **Default:** `Image` | `Text` | `Annotations`

Specifies a label for a view. It appears as title prefix in the content type toggle, next to its icon in the view toggles of the panel header (in wide panels) and, for the annotations view, in its toolbar.

---

##### `panelViews[i].showContentTypesToggle`

- **Type:** Boolean
- **Default:** `true`

Controls whether a text view names its content type in its header, with the dropdown to switch it when there are several. A text view that does not set it gets `true`; a value that is not a boolean is reported as a config error and replaced by `true`. When false, the header of this view shows its label only - e.g. for a view configured with a single content type. Applies to `panels[i].views` as well. The global `showContentTypeToggle` hides it for all views.

---

##### `panelViews[i].showHeader`

- **Type:** Boolean
- **Default:** `true`

Controls whether a view shows its header: the view label, and the content type toggle of a text view, the zoom buttons of an image view or the annotation count, filters and mode toggle of the annotations view. When false, the header is hidden completely and the view starts right below the panel header - an image view then has no zoom buttons (it still zooms with the mouse wheel and gestures), the annotations view no filters and no mode toggle (the annotations are shown in the configured `annotations.defaultMode`, unfiltered or with the configured preselection). In the aligned annotations mode the annotation cards still line up with their targets when the text and the annotations view do not both hide or both show their header. A value that is not a boolean is reported as a config error and replaced by `true`. Applies to `panels[i].views` as well.

---

##### `panelViews[i].view`

- **Type:** `image` | `text` | `annotations`
- **Default:** `image` | `text`

Specifies a view identifier that should be loaded into a split pane. `annotations` shows the annotations of the item; `activeContentType` and `contentTypes` do not apply to it.

---

##### `panelViews[i].visible`

- **Type:** Boolean
- **Default:** `true`

Controls whether this view is visible in the panel. When false, the view will be hidden but can be toggled on in the panel header. For the annotations view the default is `false`: `true` opens the panel with its annotations shown. Afterwards they are shown and hidden by the user, a selected annotation or a cross-reference.

---

##### `rootCollections`

- **Type:** String[]
- **Default:** `[]`

Specifies a list of TextAPI collection URLs, DTS entry point URLs or DTS collection endpoint URLs that appear in the global tree on the left. Users navigate and open new panels from those collections.

---

##### `showAddNewPanelButton`

- **Type:** Boolean
- **Default:** `true`

Toggles the display of the "add new panel" button.

---

##### `showCollectionTitle`

- **Type:** Boolean
- **Default:** `true`

Toggles the display of the collection title button in the panel header. When false, the collection title (and its compact icon variant on narrow panels) is hidden.

---

##### `showContentTypeToggle`

- **Type:** Boolean
- **Default:** `true`

Toggles the display of the content type toggle in the headers of the text views. When false, the headers show the view label only - use [`panelViews[i].showHeader`](#panelviewsishowheader) to hide them completely.

---

##### `showGlobalTree`

- **Type:** Boolean
- **Default:** `true`

Toggles the display of the global tree on the left. When false the toggle button in the header is hidden.

---

##### `showShareButton`

- **Type:** Boolean
- **Default:** `true`

Toggles the display of the "Share" button. Set it to false when your application provides its own share UI, see [Creating the share URL programmatically](#creating-the-share-url-programmatically).

---

##### `showSynopsisNavigation`

- **Type:** Boolean
- **Default:** `true`

Controls whether the Sync Target Navigation is rendered in panels. Set to `false` to hide it in all panels - can be overridden per panel via `panels[i].showSynopsisNavigation`.

---

##### `theme`

- **Type:** Object
- **Default:** `{}`

Specifies theme settings for UI elements.

---

##### `theme.primaryColor`

- **Type:** String
- **Default:** `#3456aa`, `rgb(79, 70, 229)`, `hsl(243, 75%, 59%)`, `oklch(0.4743 0.1405 264.94)`

Primary color of UI elements. Used on buttons and other interactive elements. The value can be provided as string in the following color systems: hex, rgb, hsl, oklch. Alpha channel is not supported.

---

##### `theme.mode`

- **Type:** String: `"light"` | `"dark"` | `"system"`
- **Default:** `"system"`

Initial color scheme of the UI. `"system"` follows the `prefers-color-scheme` media query. Applies only when the user has not explicitly chosen a theme via the theme toggle. A persisted choice always takes precedence.

---

##### Theming with CSS variables

The whole TIDO UI is driven by CSS custom properties defined on the `.tido` root (light) and `.tido.dark` (dark). Every component resolves colors through them, so you can apply a complete theme by overriding a few variables in your own stylesheet (loaded after the bundle):

```css
.tido {
  --background: oklch(0.95 0.01 250);
  --foreground: oklch(0.2 0.02 250);
  --accent: oklch(0.9 0.03 250);
  --border: oklch(0.75 0.01 250);
}
.tido.dark {
  --background: oklch(0.18 0.01 250);
  --foreground: oklch(0.9 0.01 250);
  --accent: oklch(0.28 0.02 250);
  --border: oklch(1 0 0 / 8%);
}
```

Available variables: `--background`, `--foreground`, `--primary`, `--primary-foreground`, `--accent`, `--accent-foreground`, `--muted`, `--muted-foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--tooltip`, `--tooltip-foreground`, `--secondary`, `--secondary-foreground`, `--border`, `--input`, `--ring`, `--destructive`, `--success`.

`--primary` resolves to `--tido-color-primary`, which is injected from `theme.primaryColor`; it can also be overridden via CSS. The primary foreground is chosen automatically for contrast based on the primary color's lightness.

---

##### `title`

- **Type:** String
- **Default:** *(empty)*

Specifies the main title of the app in the header. Translatable.

---

##### `translations`

- **Type:** Object
- **Default:** `null`

Specifies a custom translations object. See [translations](#translations) chapter.

---

##### `translations.[lang]`

- **Type:** TranslationNamespace

Defines a language key. The value is a TranslationNamespace object.

---

##### `translations.[lang].[namespace]`

- **Type:** Object

Defines a translation key/value pair for a supported language. You can override existing key/value pairs or define custom key/value pairs. There is a [list](#translations) that we expose for overriding in the configuration.

---

##### `translations.[lang].[namespace].[translationKey]`

- **Type:** String

Defines a translation key/value pair for a supported language. You can override existing key/value pairs or define custom key/value pairs. There is a [list](#translations) that we expose for overriding in the configuration.

---

##### `tree`

- **Type:** Object
- **Default:** `{}`

Specifies settings for the trees (global tree and collection selection).

---

##### `tree.showItemLevel`

- **Type:** Boolean
- **Default:** `true`

Toggles the display of items in the trees. When false, manifests are the last level of the tree and selecting one opens its first item.

---

##### `tree.showRootNode`

- **Type:** Boolean
- **Default:** `true`

Toggles the display of the root node in the trees (global tree, collection selection and the collection tree of a panel). When false, the root node is hidden and its direct children are the top level of the tree. When true, the root node is shown, expanded. With several `rootCollections` there is no single root, so all of them are shown.

### Panel Views
This array of `PanelViewConfig` objects defines the actual visible content inside a panel. It is a list of
objects, each of which creates a resizable split pane inside the panel. This configuration will be applied to all
additionally added panels. Users can toggle on/off each split pane in the panel header: a group of toggles, one per view in the order of the
panes, of which several can be on at once. Each toggle shows your configured label next to its icon (in narrow panels
only the icon). If no label is stated, it will show the kind of the view instead. At least one text or image view
stays on.

The annotations are a view as well. Add one with `"view": "annotations"` to choose where they appear and how they are
labelled; panels without one show no annotations at all. Their toggle is part of the same group and
can be switched on only when the item has annotations; while they are shown it stays enabled, so they can be closed.

**Example:**

```json
{
  "panelViews": [
    { "view": "annotations", "label": "Commentary" },
    { "view": "text", "label": "Transcription", "activeContentType": "transcription" },
    { "view": "image", "label": "Facsimile" }
  ]
}
```

### Annotations
We provide configuration options to customize both the display and filtering of annotations.

The configuration is organized by concern. Each aspect can be defined independently using its own configuration object
under a dedicated key.

Working with annotations, especially variants, can be complex.
Variant annotations reference one or more witnesses, which are identified by string identifiers.
Within the configuration, these witness identifiers are treated as annotation types.
This allows you to apply the same configuration principles to witnesses as you would to any other annotation type.

If no annotations configuration is provided at all, TIDO will discover the currently available annotations on-the-fly.
The visible types and filters are highly dependent on the loaded  panel content.

#### Types

| Key   | Type                    |
|-------|-------------------------|
| types | AnnotationTypeConfigMap |

A map of config objects for annotation types. Each key represents the annotation type string ("x-content-type").
Each value is an `AnnotationTypeConfig` object for setting a custom label and icon.
These values will be used in the UI to customize the display of annotations items in the annotations view of the panel.

As mentioned above, variant annotations are a special case. In order to configure the witnesses display,
you can set a the `idno` value from the `refs`-Array in the annotationsPage response.

**Example:**

```json
{
  "annotations": {
    "types": {
      "Place": { "label": "Ort" },
      "witness_a": { "label": "Witness A" }
    }
  }
}
```

#### Filters

| Key     | Type                    |
|---------|-------------------------|
| filters | AnnotationFiltersConfig |

Annotations displayed in the annotations view can be filtered by their type. You can define a hierarchical structure for these
filter options, referred to as a filter tree.
Each node in the filter tree can control multiple annotation types simultaneously. Therefore, you need to
specify an array of annotation types that should be affected by a given filter node.

At the root level, you can optionally define a `rootSelectionRule` (allowed values: `multiple` or `single`) to control
the overall behavior and layout of the filter UI:

If set to `single`, the UI renders a tab bar containing the root-level nodes and a content area below it.
Selecting a tab updates the content area to display the child nodes of the selected root option.

If set to `multiple`, a multi-selection tree is rendered without a tab bar,
allowing multiple root-level nodes to be selected simultaneously.

If the rule is not specified, we set it to `multiple`.

**Example:**

```json
{
  "annotations": {
    "filters": {
      "rootSelectionRule": "single",
      "items": [
        {
          "label": "Variants",
          "types": ["Variant"],
          "items": [
            {
              "label": "Witness A",
              "types": ["witness_a"]
            },
            {
              "label": "Witness B",
              "types": ["witness_b"]
            }
          ]
        },
        {
          "label": "Commentary",
          "items": [
            {
              "label": "Entities",
              "items": [
                {
                  "label": "Places",
                  "types": ["place", "region"]
                },
                {
                  "label": "Persons",
                  "types": ["person"]
                }
              ]
            },
            {
              "label": "Additions",
              "types": ["addition"]
            }
          ]
        },
        {
          "label": "Dictionary",
          "types": ["dict"]
        }
      ]
    }
  }
}

```

#### AnnotationsMode

By default we provide an AnnotationsMode toggle which enables switching between `list` and `aligned` mode. Aligned mode
will arrange annotations at the top position of text targets. List mode will ignore positioning and arrange the annotations
vertically one after another.
To specify the initial selected mode you should add `defaultMode` in `annotations` config as following.

**Example:**

```json
{
  "annotations": {
    "defaultMode": "list"
  }
}
```

You can also have only one mode of annotations. In this case AnnotationsToggle is not shown anymore.
To accomplish this, you should add `singleMode` key in config as shown below.

**Example:**

```json
{
  "annotations": {
    "singleMode": "aligned"
  }
}
```

If no key regarding modes is specified, then by default AnnotationsToggle is shown with `aligned` mode as initially selected.

#### Disable Synopsis Selection

By default, clicking a sync target in a text view establishes a synopsis connection, allowing cross-panel scrolling and alignment. To disable this behavior, set `disableSynopsisSelection` to `true`. When disabled, sync target clicks are ignored and the synopsis section in the annotation popover is hidden. The base annotation highlight on sync targets is unaffected.

**Example:**

```json
{
  "annotations": {
    "disableSynopsisSelection": true
  }
}
```


### Translations
We provide a flexible way to use TIDO in your desired language. First of all we keep all translation keys in files
under `public/translations`. Each file has to follow the naming convention `[ISO 639-1 language code].json`. By default,
we provide a limited amount of supported languages. However, you can configure your custom languages though the TIDO config object.
Append your language under the `translations` key in the config and set the `lang` key to your language, so it is treated
as active language.

#### Collection Namespaces
In TIDO we give you the ability to define custom translations for different collections.

**This is how it works:**
The translation key/value pairs are always wrapped by a namespace which can be either `common` or a collection slug.
The default namespace is `common` and is used as a fallback namespace.
You have to provide at least one namespace in your translation objects. If you don't need to use collection namespaces it still has to be `common`.
If the namespace is a TextAPI collection slug,
we check at initialization time of each panel whether there is a match between the namespace key and the slug from the loaded collection.
You don't need to provide a full set of translation key/value pairs on each namespace.
As mentioned before, `common` is a fallback namespace, so if any translation key is missing on your collection namespace, it will still be translated from the `common`namespace.

Hint: There is a difference between fixed keys that we use internally (like `add_new_panel`) or dynamic keys that we might
receive from the TextAPI (like dynamic metadata keys). If you want to translate the latter ones, just state them as keys to your translation object.

**Example:**

```json
{
  "lang": "fr",
  "translations": {
    "fr": {
      "common": {
        "add_new_panel": "Ajouter un nouveau panneau",
        "title": "Titre",
        "my_custom_key": "Valeur très importante",
        "That one string": "Ce texte",
        "manifest": "manuscrit"
      },
      "special_collection": {
        "manifest": "livre"
      }
    }
  }
}
```
You can see that the first two keys `add_new_panel` and `title` are our fixed app keys and the other two keys are custom
project keys. If you set `lang` to a language that we don't support and omit certain translations in your config,
we will display those in English. If you don't provide a translation for a custom key, it will be displayed just as-is.
Also notice how the `manifest` key is being set to a different word for `special_collection`.

## Bookmarking

You can save and share your current view with the bookmarking feature.
This is useful e.g. when you want to create TIDO-Link from a search result or comparing multiple texts and
share it to a colleague.

### How it works
TIDO reads and creates a string that is assigned as value to the `tido` GET-parameter at the URL.
We inherit the principles of the [IIIF Content State API](https://iiif.io/api/content-state/1.0/) and use a similar approach.
The value of the `tido` GET-Parameter can be either a URL that returns a `TidoContentState` JSON or
an encoded `TidoContentState` JSON string. The `TidoContentState` contains all the information needed to recreate
a certain panel configuration. If users want to create a new sharable state, they can click the "Share"-button in the app
header and copy the resulting link.

### Working with the state object
We export a TypeScript interface `TidoContentState` where you can inspect the structure of the state object.

#### TidoContentState

The top-level content state object follows the [IIIF Content State](https://iiif.io/api/content-state/1.0/) pattern:

| Key        | Type                       | Required | Description                                                                 |
|------------|----------------------------|----------|-----------------------------------------------------------------------------|
| type       | `'Annotation'`             | Yes      | Always `'Annotation'`. Identifies this as a content state object.            |
| motivation | `['contentState']`         | Yes      | Always `['contentState']`. Describes the purpose of this annotation.        |
| target     | `TidoContentStateTarget[]` | Yes      | Array of panel targets. Each element represents one open panel.             |

#### TidoContentStateTarget

Each target in the array describes a panel to open. Targets are nested via `partOf` to express the hierarchy Item → Manifest → Collection:

| Key   | Type                       | Required | Description                                                                                           |
|-------|----------------------------|----------|-------------------------------------------------------------------------------------------------------|
| id    | `string`                   | Yes      | URL identifying the resource (item, manifest, or collection URL from the TextAPI).                   |
| type  | `'Item' \| 'Manifest' \| 'Collection'` | Yes      | The resource type. The outermost target should be `'Item'`.                                  |
| partOf | `TidoContentStateTarget` | No       | Nested parent target. An Item references its Manifest, which in turn references its Collection.       |
| state | `TidoContentStatePanelState` | No    | Panel-level state such as active views and selected annotation.                                       |

#### TidoContentStatePanelState

Optional state attached to the outermost (Item) target:

| Key        | Type                       | Required | Description                                                                              |
|------------|----------------------------|----------|------------------------------------------------------------------------------------------|
| views      | `Partial<PanelView>[]`     | No       | Array describing the kind, visibility and active content type of each view in the panel, in the order of the panel views. |
| annotation | `string \| Annotation`     | No       | Either the ID of an annotation of the item to select when the panel loads, or a whole annotation whose targets are highlighted - see [Highlighting an annotation](#highlighting-an-annotation). |

#### PanelView (partial)

Each element in the `views` array supports the following keys (all optional within the content state context):

| Key              | Type       | Description                                                                                     |
|------------------|------------|-------------------------------------------------------------------------------------------------|
| view             | `'text' \| 'image' \| 'annotations'` | The kind of the view. The element is only applied to the panel view at the same position when it is of this kind - otherwise that panel view keeps its configuration, e.g. when the panel views changed since the bookmark was made. Elements without it are applied by position. |
| visible          | `boolean`  | Whether the view is visible. Hidden views can be switched on with the view toggles in the panel header. |
| activeContentType| `string`   | The content type to activate by default when multiple `contentTypes` are available.              |

#### Full example

```
{
  type: 'Annotation',
  motivation: ['contentState'],
  target: [
    {
      id: 'https://example.com/my-item-1',
      type: 'Item',
      partOf: {
        id: 'https://example.com/my-manifest-1',
        type: 'Manifest',
        partOf: {
          id: 'https://example.com/my-collection-1',
          type: 'Collection'
        }
      },
      state: {
        views: [
          { view: 'text', visible: true, activeContentType: 'diplomatic' },
          { view: 'image', visible: true },
          { view: 'annotations', visible: false }
        ],
        annotation: 'annotation-123'
      }
    }
  ]
}
```

This object opens one panel loading `https://example.com/my-item-1`. Since TIDO panels need further
information from a manifest and collection, those URLs are provided via the nested `partOf` targets. This hierarchy is compliant
with the `PanelConfig` object from the [configuration](#the-keys-in-detail).

The `Item` and `Manifest` targets are optional: TIDO will load the first elements from the respective sequences if omitted.
The `Collection` target is required so TIDO can resolve the correct panel context.

#### Highlighting an annotation

Instead of an ID, `state.annotation` can hold a whole [W3C Web Annotation](https://www.w3.org/TR/annotation-model/) object.
It does not have to be one of the annotations of the item: TIDO highlights its targets temporarily in the texts of the panel,
and selects nothing.

```
state: {
  annotation: {
    id: 'https://example.com/my-annotation',
    type: 'Annotation',
    body: { type: 'TextualBody', value: 'Images of water and the sea', format: 'text/plain' },
    target: [
      {
        source: 'https://example.com/my-item-1/transcription.html',
        selector: { type: 'CssSelector', value: '#narcissus' },
        format: 'text/html'
      },
      {
        source: { id: 'https://example.com/my-item-1/diplomatic.html' },
        selector: { type: 'CssSelector', value: '#para14' },
        format: 'text/html'
      }
    ]
  }
}
```

The targets are read like those of any annotation in TIDO: `target` can be a single target or an array, `source` a URL or
an object with an `id`, and the targeted element is given by a `CssSelector`. A target without a source or a CSS selector is
left out.

- The annotation has priority over the panel views of the configuration and of `state.views`: the panel shows a text view for
  each text the annotation targets, in the order of its targets, followed by the annotations view. The contents of a target are
  retrieved from its item: the one given by its source (`source.item`), else the item of the bookmark. Its text view offers the
  content types of that item and shows the one of the content whose `id` is the source of the target - any target with a source
  counts here, with or without a selector. When no target is a text of its item,
  the panel views stay as they are.
- Each of these texts highlights its targets and scrolls the upper most one into the middle of the view. The header of the
  text view shows how many elements are highlighted, and a button that removes the highlight.
- The highlight is removed from a text, and does not come back, when the user removes it, switches the content type of the
  view or switches the view off. Navigating to another item removes it from the panel.

### Encoding/Decoding
We provide the `encodeState` and `decodeState` functions as export in our npm package. You can use them like this:

```JavaScript
import { encodeState, decodeState } from 'tido'

const encoded = await encodeState(myState)
const decoded = await decodeState(encoded)
```

In case you want to implement the mechanism yourself, here is the procedure:

- Encoding:
  1. JSON-stringify the state object
  2. GZIP-compress the JSON string
  3. Base64 encode the compressed string
  4. Convert to Base64URL (replace + with - and / with _, remove = )

- Decoding:
  1. Convert Base64URL to Base64
  2. Convert Base64 to binary
  3. GZIP-decompress the binary
  4. Parse JSON string to object

### Creating the share URL programmatically
If your application brings its own share UI, you can hide the "Share" button with [`showShareButton`](#showsharebutton)
and create the URL yourself. `getShareUrl` returns the same URL as the share dialog: the current state of all panels,
set as `tido` GET-parameter.

```JavaScript
import { Tido, getShareUrl } from 'tido'

<Tido config={{ showShareButton: false }} />

// e.g. in the click handler of your own dialog
const url = await getShareUrl()
```

With the embedded bundle the function is available as `Tido.getShareUrl()`.

By default the parameter is added to the current location. Pass a `baseUrl` if the page to share has a different URL:

```JavaScript
const url = await getShareUrl({ baseUrl: 'https://example.com/edition' })
```

The returned promise rejects while a panel is still loading, so call the function after `onReady` has fired.

A complete page with its own share button and dialog is in [`examples/share.html`](examples/share.html).

## Text Sanitization

TIDO uses [DOMPurify](https://github.com/cure53/DOMPurify) to sanitize the incoming text in order to provide
the best security possible while working with dynamic HTML strings.
We **extend** the [default configuration](https://github.com/cure53/DOMPurify/blob/main/src) of DOMPurify
with the followings:

### Forbidden Tags

- `input`
- `script`
- `noscript`
- `iframe`
- `frame`
- `frameset`
- `noframes`
- `applet`
- `base`
- `meta`
- `form`

### Allowed Attributes

- `target`
- `rel`

## Getting Started (Developers)

### Prerequisites

To get TIDO up and running you should have the following software installed:

- **npm**
- **nvm**

**Note**:

We recommend to make use of `nvm`, since there might be issues with npm regarding permissions.
The main purpose of `nvm` is to have multiple node versions installed in regards to different projects which might demand some sort of backwards compatibility.
It enables you to just switch to the appropriate node version.
Besides it also keeps track of resolving permission issues, since all your global installations go to your home directory (~/.nvm/) instead of being applied systemwide.

### Install

#### Set up `nvm` and the recent stable version of `node.js`

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.35.3/install.sh | bash
nvm install stable
```

**Note**:
After the nvm installation is done, please `restart` your shell session once. That's due to changes to your profile environment.

#### Clone the Repository

```bash
git clone git@github.com:subugoe/tido.git
git checkout next
```

#### Get the Dependencies

Head over to your project directory, where you just cloned the repository to as described above and get all the dependencies needed by typing:

```bash
cd /path/to/projectdir
npm install
```

That's it. You should now be able to run the Viewer.

### Build

Please run this command to create a production build.

```bash
npm run build
```

The output files are located at `/dist`.

### Local Development

#### Serve Development Build

Builds the app in `development mode` (hot reloading, error reporting, etc.).

```bash
npm run dev
```

Check `examples/config` to find more configurations that we have prepared. You can then run `npm run dev [name]` to load
that specific config. Example:

```bash
npm run dev 4w
```
Also, you can modify `/index.html` to load your required TIDO configuration.

The development build will be available under `localhost:5173`.

#### Preview Production Build with examples

You can also inspect some [example TIDO configurations](#preview-production-build-with-examples) that we provide under `/examples`.
Run this command which will create a TIDO production build, copy the result files into `/examples`
and start up a local web server:

```bash
npm run preview:examples
```

These examples are available under `localhost:2222`. Each example has its own HTML file:

- `http://localhost:2222/[example-name].html`

#### Start Mock API

We provide several mock JSON files in order to create API endpoints for testing purposes.
You can start your own local API server with this command:

```bash
npm run api
```

The server will be available at `localhost:8181`. Check out [`/tests/mocks`](#testing) to inspect the files.

### Testing

We run tests only on production code. So you need to make sure to [create a TIDO build](#build) before starting to run tests.

#### Quick Test Run

This is a minimal command to run tests once on your local machine.

- `npm run api & npm run test`

#### Testing In Detail

If you want to gain more control during development you can do the following.
Prepare the environment before running the tests:

- [`npm run api`](#start-mock-api)
- [`npm run preview:examples`](#preview-production-build-with-examples)

Now you can run the tests on your local machine with a proper Cypress UI and selective steps
or run the tests only in headless mode which will prompt the results on the console.

- `npm run cypress` or `npm run cypress:headless`

#### Unit Tests

Logic that does not need a browser is covered by unit tests next to the modules they test (`src/**/*.test.ts`). They run on the source code with [Vitest](https://vitest.dev) and need neither a build nor the mock API:

- `npm run test:unit`

### Linting

```bash
npm run lint            # to lint all the files at once
npm run lint:js         # to lint js files only
npm run lint:markdown   # to lint the markdown
npm run lint:scss       # to lint the styles
npm run lint:vue        # to lint vue files only
```

### Generate TextAPI support table

We maintain a JSON file (`/.validation/support-matrix.json`) that keeps track of supported TextAPI features.
If you need to recreate that file and rerender `/SUPPORT.md`, here is an explanation:

- Make sure you run NodeJS version >= 20
- Set `GITLAB_ACCESS_TOKEN` in `/.env` file
- Run `node ./.validation/create-support-matrix.js`
- Inspect `/.validation/support-matrix.json`, all status values are set to 0 (= not supported) by default
- Edit the statuses manually: 0 = not supported, 1 = supported, 2 = partially supported, 3 = unused
- Run `node ./.validation/create-support-matrix.js` again to generate new `/SUPPORT.md`

## API Support

All requests go directly from the browser to the API. Start URLs are set in the [configuration](#configuration) with
`rootCollections` and `panels`. TIDO follows the links in the responses from there.

### TextAPI

The [TextAPI](https://subugoe.pages.gwdg.de/emo/text-api/) is the primary data source and covers all features of TIDO.

- A **collection** groups manifests or further collections and appears as a node in the global tree.
- A **manifest** is one text witness or work, e.g. a manuscript or a print, with its metadata.
- An **item** is one unit of a manifest, e.g. a page, with its text contents, an image and its annotations.

Text contents can be `text/html`, `text/plain`, `text/xml` or `application/xhtml+xml`. They are sanitized before
display (see [Text Sanitization](#text-sanitization)). Which TextAPI keys TIDO evaluates is listed in
[State of TextAPI support](SUPPORT.md).

### Annotation API

Annotations come from an [Annotation API](https://editions.sub.uni-goettingen.de/annotationapi-specs/0.1.0/schema.json)
endpoint, based on the [W3C Web Annotation Data Model](https://www.w3.org/TR/annotation-model/). TIDO finds it via
the `annotationCollection` URL of a TextAPI item. Display and filtering are configured in [Annotations](#annotations).

### IIIF Image API

An item image is either a plain image file (PNG, JPEG) or a [IIIF Image API](https://iiif.io/api/image/3.0/) service.
For IIIF, the image URL points to the `info.json` and the image carries `"x-type": "iiif"`, which enables tiled deep zoom.

### DTS

TIDO has basic support for [Distributed Text Services (DTS) 1.0](https://dtsapi.org). Use a DTS entry point or
collection endpoint URL wherever the config takes a TextAPI collection URL:

```json
{
  "rootCollections": ["https://dots.chartes.psl.eu/demo/api/dts/"],
  "panels": [
    {
      "collection": "https://dots.chartes.psl.eu/demo/api/dts/collection?id=ENCPOS_c2",
      "manifest": "https://dots.chartes.psl.eu/demo/api/dts/collection?id=ENCPOS_1849_c2"
    }
  ]
}
```

DTS collections appear in the global tree, and each resource opens as one complete document in the text view.
In `panels`, `manifest` takes the collection endpoint URL of a resource. TEI documents are shown as plain text
paragraphs. The Navigation endpoint (passages by `ref`), inline TEI styling, annotations and images are not
supported. Try it locally with `npm run dev dts`.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct, and the process for submitting pull requests to us.

## Versioning

We use [SemVer](https://semver.org/) for versioning. For the versions available, see the [tags on this repository](https://gitlab.gwdg.de/subugoe/emo/tido/-/tags).

## Authors

See the list of [contributors](https://github.com/subugoe/tido/graphs/contributors) who participated in this project.
