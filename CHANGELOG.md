# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [5.0.0-beta.14](https://github.com/subugoe/tido/compare/v5.0.0-beta.13...v5.0.0-beta.14) (2026-12-18)


### Features

* add display a link annotation in popover ([#1277](https://github.com/subugoe/tido/issues/1277)) ([787c49f](https://github.com/subugoe/tido/commit/787c49f98b95546e8bba02d5d0e99c59f00e0ded))
* add new aligned annotation mode with groups ([#1280](https://github.com/subugoe/tido/issues/1280)) ([039d92b](https://github.com/subugoe/tido/commit/039d92b009ff8003a58400dfd8e146eebb750260))
* allow hiding the header of a view with "showHeader" config option ([9863db7](https://github.com/subugoe/tido/commit/9863db7b6a353efc047c3b6d99c9bb49eba0cad6))
* DTS API bridge ([a581f6a](https://github.com/subugoe/tido/commit/a581f6acb8721be11e0235e8ca6d5ed3b5632e53))
* implement bookmarking of a target in text and in annotation ([#1282](https://github.com/subugoe/tido/issues/1282)) ([70a8e04](https://github.com/subugoe/tido/commit/70a8e04bae511d81d0cf2f069819b07a7d156927))
* keep view headers while loading and show a skeleton for the annotations count ([8932c05](https://github.com/subugoe/tido/commit/8932c0537ba72d5cbf9af84bfb232a7ba184410f))
* make the annotations a panel view ([#1278](https://github.com/subugoe/tido/issues/1278)) ([1c3d15d](https://github.com/subugoe/tido/commit/1c3d15dfaf3ad70f319512102a92ab6129599099))
* name annotations by their description ([e5482a2](https://github.com/subugoe/tido/commit/e5482a2d3e4ed868a59e5fea028e69518ee3dcaf))
* open several rows at once in the aligned detail overlay ([d34dea1](https://github.com/subugoe/tido/commit/d34dea13fa13ea386ce7e34a8f0ef861f2ddfa03))
* open the link of a linking annotation through a link action ([7d06a70](https://github.com/subugoe/tido/commit/7d06a703b5e0200ca27b700704bbbefdf63ec17f))


### Bug Fixes

* apply a preselected annotation once its target is laid out in the aligned column ([96a9ff8](https://github.com/subugoe/tido/commit/96a9ff80931468a45e22216646a391c384c5655b))
* keep the link action of a popover annotation item inside the item ([b3c9959](https://github.com/subugoe/tido/commit/b3c995980db67bf18d16fb777a6813f2f9905dd2))
* raise cross-reference link contrast and stabilise a11y checks ([3e90939](https://github.com/subugoe/tido/commit/3e90939c04ba3ccc088c21996b15250161e82301))


### Docs

* add supported APIs overview and API support details incl. DTS ([135c50d](https://github.com/subugoe/tido/commit/135c50d774a90238cf751f8c70899784424b5361))


### Refactoring

* extract panel logic from components into tested utils ([411da8f](https://github.com/subugoe/tido/commit/411da8fa6253f9e32bbb9ca3dc918f084abca408))

## [5.0.0-beta.13](https://github.com/subugoe/tido/compare/v5.0.0-beta.12...v5.0.0-beta.13) (2026-11-26)


### Features

* add a skeleton for WitnessItem while the witness is being checked ([d4b6d69](https://github.com/subugoe/tido/commit/d4b6d690afaa2ffd596402db6020a8b2419119e3))
* add all synoptical connections in popover when clicking the sync target ([066decd](https://github.com/subugoe/tido/commit/066decd8750773e4aeb149b3e86b1dadc0e96b5e))
* expose the share url as getShareUrl and hide the share button by config ([#1189](https://github.com/subugoe/tido/issues/1189)) ([3ca08fb](https://github.com/subugoe/tido/commit/3ca08fb3a12f11d874d7640eae140b255c310e59))
* remove the cross ref style after 3s when the target is shown ([#1213](https://github.com/subugoe/tido/issues/1213)) ([0651109](https://github.com/subugoe/tido/commit/0651109ab7e846c64512bd23010f0b4e49998bbd))
* replace metadata accordion layout with flat content sections ([80617d9](https://github.com/subugoe/tido/commit/80617d98de41b633d29f0661421f0463877cdfd1))
* resolve panel views in one module and hide empty views by config ([f5096db](https://github.com/subugoe/tido/commit/f5096db1a2a573f5ed365a369456034a9df516ec))
* show a disabled witness in popover when there are errors + an info tooltip ([208b9c9](https://github.com/subugoe/tido/commit/208b9c921b2d7f673a4df7d22c0ae06bcb8bdf48))
* update metadata popover content design ([185cf54](https://github.com/subugoe/tido/commit/185cf54dd740d3f7f025738a0bbb09a77d178228))


### Bug Fixes

* add a title for annotation popover and place the content below it ([9cd5ef4](https://github.com/subugoe/tido/commit/9cd5ef43f392057fbf52c09e463739f9d30fac3d))
* add the active style to a target which has annotation popover ([4e0a5fb](https://github.com/subugoe/tido/commit/4e0a5fb00a8df9900d35052196014d5fa6472393))
* should show cross ref annotation in popover when clicking a target inside cross ref ([#943](https://github.com/subugoe/tido/issues/943)) ([7a473c7](https://github.com/subugoe/tido/commit/7a473c7cb2b12d307dc5ff89039541defb4df900))
* **synopsis:** avoid programmatic scroll from creating new sync connection while scrolling ([ab6b577](https://github.com/subugoe/tido/commit/ab6b5776d0ca48fcb19f177800b5e0a2091ea40e))

## [5.0.0-beta.12](https://github.com/subugoe/tido/compare/v5.0.0-beta.11...v5.0.0-beta.12) (2026-11-10)


### Features

* add a config to enable PanelViews to span full viewport width, instead of (viewport - sidebar) ([#1236](https://github.com/subugoe/tido/issues/1236)) ([1c8ff5e](https://github.com/subugoe/tido/commit/1c8ff5eadf8038628058ccbd8600525234cd3c83))
* add an empty state for image view when the image is missing and is configured in panelViews ([f7c2987](https://github.com/subugoe/tido/commit/f7c29879660210ed492dc1536a3e67ba9a792160))
* add back greedy initial panel width ([22b269f](https://github.com/subugoe/tido/commit/22b269fea45e96d5e552131dd4cbb22225bb9e4d))
* add configurable option to display the item level in tree ([#1227](https://github.com/subugoe/tido/issues/1227)) ([a72ac73](https://github.com/subugoe/tido/commit/a72ac73a0d0229032f1aad19c6358f94c1113d02))
* add make display of a single rootNode in trees as configurable ([#1238](https://github.com/subugoe/tido/issues/1238)) ([a8ee902](https://github.com/subugoe/tido/commit/a8ee902a35b4715fb4fc61c94409b6924cc983b1))
* add resize handle between the panelViews in a panel ([#1240](https://github.com/subugoe/tido/issues/1240)) ([4d5ae38](https://github.com/subugoe/tido/commit/4d5ae3886a32268e06a913d3ed2e2147d1b506ba))
* add show existing collections dialog when there is no need for adding dynamic collections in project ([#1225](https://github.com/subugoe/tido/issues/1225)) ([5938a5b](https://github.com/subugoe/tido/commit/5938a5b0b4ea6a3d05676872dc278b62994e61b6))
* add viewsRatioWidth to enable the projects to display the views in their desired size ([#1235](https://github.com/subugoe/tido/issues/1235)) ([3823ac5](https://github.com/subugoe/tido/commit/3823ac57abba2b2c62fb27fad6961b6199e3f0a4))
* align an annotation to its uppermost target in any text ([ae2efda](https://github.com/subugoe/tido/commit/ae2efdabb0a47e79d1476a285e71165e73272ab3))
* completely isolate the translations within a TIDO instance even for the functions outside of react context and for console errors ([d40d6cc](https://github.com/subugoe/tido/commit/d40d6cc4c731aefdb8fcaae6aec49f469885e84a))
* create a new i18n instance for each reinitialisation of TIDO with a new config (might be a new translations, new lang) ([#1233](https://github.com/subugoe/tido/issues/1233)) ([2e94259](https://github.com/subugoe/tido/commit/2e942592b6cf6f62d8e3a806d6f54bf60dc7fb24))
* display text warning when there are problems with computing synoptic targets of a text ([159f909](https://github.com/subugoe/tido/commit/159f90955646fa4a6f2d12e1cb0305a2daee81e7))
* display warning when there are errors with synoptic annotations + catch errors when styling targets in text ([156d6d6](https://github.com/subugoe/tido/commit/156d6d6124c81ead0e5bd0cd9c07da478b948faf))
* use TextAPI v2 format for assets instead of the old one ([#1219](https://github.com/subugoe/tido/issues/1219)) ([7f80ddd](https://github.com/subugoe/tido/commit/7f80ddd70572f5d8e6cade2afff166b7280d066b))


### Bug Fixes

* add scope to querySelectorAll to scope the search of found candidates only to the text ([85f1a50](https://github.com/subugoe/tido/commit/85f1a50129804c7099ee5b85589faeb862028e6e))
* apply annotations filters correctly when we have multiple type filters configured ([d83ba52](https://github.com/subugoe/tido/commit/d83ba528a69eb09a31c92ff937d0a7a0b39fcdb5))
* apply the active annotation filters on initial load ([#1203](https://github.com/subugoe/tido/issues/1203)) ([5c321a2](https://github.com/subugoe/tido/commit/5c321a21633be5c6111815ce52af64de567f24b0))
* dismiss the annotations which do not have a target in text ([e797a5b](https://github.com/subugoe/tido/commit/e797a5b09e660f5a24fe254f08fd00c0bd4776b3))
* display the annotations in sidebar, even if there were problems with annotation matching in text (i.e selector value error) ([5fb05c8](https://github.com/subugoe/tido/commit/5fb05c8cdbbf89a53223faf54fd93ecc7401d053))
* display the content in panel header in equal sized columns to prevent the panel Title from not jumping when the "Annotations" button is hidden when no annotations ([3187660](https://github.com/subugoe/tido/commit/318766070f2fadd8fa2c71f475e2aa6cfd5893f4))
* do not show image view when the `image` is missing [not configured panelViews] + do this check on every item navigation ([#1201](https://github.com/subugoe/tido/issues/1201)) ([3554489](https://github.com/subugoe/tido/commit/3554489c2e5a3b3d45448840e9da104f33851247))
* handle every annotation in annotation matching on its own (each target separately as well) ([d5de662](https://github.com/subugoe/tido/commit/d5de662c8fe197e8490becbe9a68a4ee9b7f5097))
* highlight all elements of a synced target whose selector lists several ([#1187](https://github.com/subugoe/tido/issues/1187)) ([5f999a5](https://github.com/subugoe/tido/commit/5f999a5a51865d363d356d3882d649b8f5db1028)), closes [#ab_11](https://github.com/subugoe/tido/issues/ab_11) [#ab_12](https://github.com/subugoe/tido/issues/ab_12)
* keep the sidebar toggle visible while navigating between items ([155b6e3](https://github.com/subugoe/tido/commit/155b6e3e571631ddf3f82a8f99f347b640a7e2d4))
* navigate to a new item should update the contentTypes ([#1244](https://github.com/subugoe/tido/issues/1244)) ([b67d62e](https://github.com/subugoe/tido/commit/b67d62e74333837e15e357daeac0ec5bd9e4ada1))
* open first leaf collection in quick view for collections holding collections ([#1211](https://github.com/subugoe/tido/issues/1211)) ([8e0952c](https://github.com/subugoe/tido/commit/8e0952cbeb4dbd7f7948e510d877f87b062df046))
* resizing the panel should not change the zoom level of image ([#1228](https://github.com/subugoe/tido/issues/1228)) ([550daf1](https://github.com/subugoe/tido/commit/550daf197a55eafb521b5df781c434a552122ad6))
* resolve the content types of text views from config and user choice ([f01583c](https://github.com/subugoe/tido/commit/f01583c68268091382297edab72f2d23076ec717))
* restore contentTypes as part of text view ([ccb8747](https://github.com/subugoe/tido/commit/ccb87478d8609366cd4e469488a11fdcc8345dba))
* scroll in text even when sidebar is open ([#1204](https://github.com/subugoe/tido/issues/1204)) ([338f69e](https://github.com/subugoe/tido/commit/338f69ef657c4525c78d0e7998851bf222fcb9cf))
* show only the manifest label if manifest has only one item and manifest's label is same as the item's label ([#1190](https://github.com/subugoe/tido/issues/1190)) ([789429a](https://github.com/subugoe/tido/commit/789429a27a2ab96607539beaa7109acb891fbd81))
* update "htmlString" and "activeContentUrl" simultaneously when rendering a new text to prevent inconsistencies ([00cb2a5](https://github.com/subugoe/tido/commit/00cb2a5f8b145ae05fa18cf50abc87a6234b4829))


### Refactoring

* display warning when there occurred even an annotation with wrong selector or no matched node in text ([46bdfad](https://github.com/subugoe/tido/commit/46bdfad207e17416e6893850241b6cfbc093ccbf))
* render text in generic text renderer and make computations regarding annotations and text in a new component + show in tooltip several warnings regarding annotations errors ([cf8b573](https://github.com/subugoe/tido/commit/cf8b5735ee42bc29247d59d4017e758ba8f60526))
* update the matchedAnnotationsMaps directly in GenericTextRenderer instead of passing it to TextRenderer ([fe3e6e1](https://github.com/subugoe/tido/commit/fe3e6e102f8544627887efd943df2b394d50d7fa))

## [5.0.0-beta.11](https://github.com/subugoe/tido/compare/v5.0.0-beta.10...v5.0.0-beta.11) (2026-10-13)


### Bug Fixes

* prevent text jumping up when we scroll down due to synoptic targets ([d03ef51](https://github.com/subugoe/tido/commit/d03ef511652f29b4470367deacc57d94be2d0f1f))
* restore instant scroll in text due to current delay ([2193a1b](https://github.com/subugoe/tido/commit/2193a1b22c11df66141c0cfa16aa520526b233a3))
* show the list of annotations in sidebar ([1fd31e4](https://github.com/subugoe/tido/commit/1fd31e4170d5a24c36df0dd8db2df20c510e9d30))


### Refactoring

* add a new annotation types file using a script + adapt code accordingly ([#1065](https://github.com/subugoe/tido/issues/1065)) ([e2f2292](https://github.com/subugoe/tido/commit/e2f2292d300dd3c4e5376cf2b5dc90ccb601ab61))
* render VariantAnnotation using GenericTextRenderer ([814451c](https://github.com/subugoe/tido/commit/814451c55d204a79e6f848e5e0a6f023c7682604))

## [5.0.0-beta.10](https://github.com/subugoe/tido/compare/v5.0.0-beta.9...v5.0.0-beta.10) (2026-09-30)


### Features

* add support for minimal resource format at collections and manifests ([79e62c8](https://github.com/subugoe/tido/commit/79e62c8b05396a5549b906ab77350a867b17ba25))
* expose synopsis colors as CSS variables ([4121255](https://github.com/subugoe/tido/commit/4121255d4a9406cf55ca1a5c749471a5aef04523))
* hide sidebar toggle when no annotations ([db5fc66](https://github.com/subugoe/tido/commit/db5fc6607930b31796380caac7c0f4652c9005d8))
* implement Panel FullScreen Mode ([#1047](https://github.com/subugoe/tido/issues/1047)) ([45d9644](https://github.com/subugoe/tido/commit/45d9644c974cbe7302748906ad246b243fac5904))
* show/hide the CollectionTitle in PanelHeader based on config option ([a97f214](https://github.com/subugoe/tido/commit/a97f2145f31ad6d7bf9ba4506c492406ea6de899))
* update and fix theme "mode" in config ([c282b17](https://github.com/subugoe/tido/commit/c282b17ba3ef1ec178c25dbc917f9a035595d818))
* update primary color shading and foreground lightness threshold ([65d5303](https://github.com/subugoe/tido/commit/65d530352144b8864b4220626e904555dcec252c))


### Bug Fixes

* avoid console error when annotations page is null ([318361a](https://github.com/subugoe/tido/commit/318361ae5a1888fa24848abb6b63cb30f668f8d5))
* navigate to new item should update the text correctly ([#1195](https://github.com/subugoe/tido/issues/1195)) ([0b637b8](https://github.com/subugoe/tido/commit/0b637b82b2484184af634ab892fbca3d6c6a90b6))
* prevent error when opening synoptic targets without configured content types ([4867305](https://github.com/subugoe/tido/commit/486730598791ced288a839a06048a9847bcb8fed))
* set badges in annotation popover to muted instead of old accent ([22ca72e](https://github.com/subugoe/tido/commit/22ca72ec444725757814797d1343e150e86365f6))
* update resize handle style ([54fae63](https://github.com/subugoe/tido/commit/54fae632f47a1b3b9d85796ee2c20a94a5bd510a))


### Refactoring

* relieve GenericTextRenderer from AnnotationPopover, most Synopsis logic, keep basic onMouseEnter, onMouseLeave, onClick ([9d50525](https://github.com/subugoe/tido/commit/9d50525ec1bda211f70ab650563b361efd6ebfc1))
* update the style of target based on a single state object (isHovered, isSelected, isParentHovered..) in one useEffect + rerender only the annotations for which their style should be updated on hovering a target or another annotation ([#1194](https://github.com/subugoe/tido/issues/1194)) ([6467165](https://github.com/subugoe/tido/commit/6467165818031f0745fa1eb65f7e29d352330526))

## [5.0.0-beta.9](https://github.com/subugoe/tido/compare/v5.0.0-beta.8...v5.0.0-beta.9) (2026-09-11)


### Features

* add preservation of selection of dynamic annotation types (no filters provided in config) ([00223c7](https://github.com/subugoe/tido/commit/00223c7bf63c168089e72e48ae1409f650b1716a))
* add quick view also to add panel dialog ([999e992](https://github.com/subugoe/tido/commit/999e992b1e5fca6591e93e1276efabfe62d4448b))
* add quick view to global tree ([2be2053](https://github.com/subugoe/tido/commit/2be20532d0309a1dd71700fb163c4b8a16393c94))
* implement the same scroll and align functionalities (text-annotation) for List Mode as in Aligned one ([2245568](https://github.com/subugoe/tido/commit/224556853152acac3528c756058bc515bde608d8))
* introduce a minimal panel width and adaptive panel header ([accbfa8](https://github.com/subugoe/tido/commit/accbfa8f984dbe96f73cecea5ea36c60318383bb))
* make header more adaptable to manifests with single item - hide item selection, merge item label into manifest label ([4ce945b](https://github.com/subugoe/tido/commit/4ce945ba65d8e0f12d6b92cd13daee0641c710c5))
* make scrollbar track color transparent to embrace different backgrounds ([57b394c](https://github.com/subugoe/tido/commit/57b394cc2ec4ee90109c1d968d4b7fcb519ec876))
* update design - remove top header and use rail sidebar instead, reduce amount of visible buttons in panel, add panel footer ([c2b4121](https://github.com/subugoe/tido/commit/c2b41217f2e3725371c9759780957f229bd475fe))
* use consistent colors from css variables to stay fully customizable by external websites ([b4a86c6](https://github.com/subugoe/tido/commit/b4a86c6fe21be7b6019627effff9049f27b85649))


### Bug Fixes

* check correctly for unnecessary image panel view ([2307752](https://github.com/subugoe/tido/commit/2307752b9e2455bd7651948605f70894d5c0ab95))
* display slug labels in tree nodes even with trailing slashes at IDs ([0b2d053](https://github.com/subugoe/tido/commit/0b2d053580c50f977f4ad383db29deaa4f7e768c))
* do not remove synopsis style when opening/close sidebar ([#1167](https://github.com/subugoe/tido/issues/1167)) ([afd1c58](https://github.com/subugoe/tido/commit/afd1c582037a368e33b9758f1b4e16590275410d))
* navigate correctly to the right manifest and item provided from bookmarking ([#1164](https://github.com/subugoe/tido/issues/1164)) ([5bd28ff](https://github.com/subugoe/tido/commit/5bd28fff3ad8fa27e2130982dd0a18a9e1eef6c6))
* remove highlighting of target when deselecting all annotation types in filters ([#1165](https://github.com/subugoe/tido/issues/1165)) ([ddfdc0b](https://github.com/subugoe/tido/commit/ddfdc0bc82ff7bf10e2583cd20bf2306451885a3))
* show the text even when annotation selectors have not a full value (i.e only "#") ([437d044](https://github.com/subugoe/tido/commit/437d044030f5575d77e9f14e6b2be45698f98089))
* support new data structure of annotation in annotation ([#1065](https://github.com/subugoe/tido/issues/1065)) ([6f37412](https://github.com/subugoe/tido/commit/6f37412f066b9d51600ef578a714bfe639a5e8ae))
* update correctly the annotations when toggling the content type and move filteredAnnotations in PanelContext ([#1171](https://github.com/subugoe/tido/issues/1171)) ([17da912](https://github.com/subugoe/tido/commit/17da912d7ec21a79b14e8153616ef5d05aa9b340))


### Docs

* add features section ([dd01d02](https://github.com/subugoe/tido/commit/dd01d0231a36baa380a19395fc0584aebf4c9577))

## [5.0.0-beta.8](https://github.com/subugoe/tido/compare/v5.0.0-beta.7...v5.0.0-beta.8) (2026-08-31)


### Features

* add "disableHighlighting" config option ([5c4545f](https://github.com/subugoe/tido/commit/5c4545f303bc55aad00c202fd07c5e202fce7e97))
* add config option "showSynopsisNavigation" ([3fcfed1](https://github.com/subugoe/tido/commit/3fcfed16a104e559976dafabdb7eb274845bc545))
* add shadow to content type toggle on scroll ([6abf355](https://github.com/subugoe/tido/commit/6abf355eb0cb83acfec431010d090059c3f2b60f))
* add support for embedded TextAPI responses by caching already requested resources ([#1089](https://github.com/subugoe/tido/issues/1089)) ([7e8fe3b](https://github.com/subugoe/tido/commit/7e8fe3b4445283c61b70d3d86f2f1a6928738984))
* avoid rendering image pane if no images were received from TextAPI item ([21e91f1](https://github.com/subugoe/tido/commit/21e91f1000f1444f63ca98c0a578bc5064ac1d67))
* show root collections from bookmarking state in global tree ([ae1ed9f](https://github.com/subugoe/tido/commit/ae1ed9f97800e92ca2e0777bcedcf6d06e5aee78))
* show simplified synopsis action area when all witnesses are already loaded, add "disableSynopsisSelection" config option ([#1151](https://github.com/subugoe/tido/issues/1151)) ([dfcc14e](https://github.com/subugoe/tido/commit/dfcc14e11300694fa7a47fe62bf84c1bc1dbe8bc))
* update design - lighter borders, smaller panel header, better dark mode colors ([946c893](https://github.com/subugoe/tido/commit/946c8938a8bf357911317cc1b71730c8cec15418))
* update panel header design - accent bg color, more room at min width ([824fd2a](https://github.com/subugoe/tido/commit/824fd2aa368f4d5d2dd5e4cf8ee981fdacc491c8))
* update synopsis area popover design - more compact, align widths ([0974688](https://github.com/subugoe/tido/commit/097468865a54257b00fa8889e33e8012aec7b50b))


### Bug Fixes

* display configured filters again ([8eeb1b6](https://github.com/subugoe/tido/commit/8eeb1b663141462f4c55c6e1745ca793424b8535))
* do not display configured tooltip annotation types as child annotations anymore ([#1157](https://github.com/subugoe/tido/issues/1157)) ([d20017f](https://github.com/subugoe/tido/commit/d20017f8a4c0128bbc82be28361d6d5b2fcc37b1))
* improve switching texts in text view ([bfcb842](https://github.com/subugoe/tido/commit/bfcb84260d37566389a0d48ad1ad7172b593b563))
* prevent unreachable annotation popover areas by make it scrollable ([#1130](https://github.com/subugoe/tido/issues/1130)) ([b88707e](https://github.com/subugoe/tido/commit/b88707e560f000ae4ff4f1d39e8a7782800f1e07))
* remove "sidebar" CSS class to avoid conflicts ([3fde38d](https://github.com/subugoe/tido/commit/3fde38d16dbf9392ab74561548880ccb2c053fa2))


### Docs

* restructure configuration table to flat list - becomes sharable ([cc8fc1b](https://github.com/subugoe/tido/commit/cc8fc1b51db1fde8923d5b47e5f0f1acdc10a01b))
* sort config keys alphabetically ([12ba45d](https://github.com/subugoe/tido/commit/12ba45daafbeb22dd19e2285f3fdea77825e464f))
* update bookmarking docs ([feaee96](https://github.com/subugoe/tido/commit/feaee965c317d46b2144ace56b92042cb871d733))

## [5.0.0-beta.7](https://github.com/subugoe/tido/compare/v5.0.0-beta.6...v5.0.0-beta.7) (2026-08-11)


### Features

* add implementation to treat an active synoptic connection separated from a selected target (style) ([d534898](https://github.com/subugoe/tido/commit/d5348981343a8d99e32645b739eb972e66ad35b5))
* do not show synopsis style on scrolling ([46c4d1b](https://github.com/subugoe/tido/commit/46c4d1b7b24efa310803418752db769cfa7c3327))
* keep the sync target navigation arrows in the same position (middle) of panel views even after opening sidebar ([#1145](https://github.com/subugoe/tido/issues/1145)) ([9f3abfc](https://github.com/subugoe/tido/commit/9f3abfc92b2ebe7a9f7e115c2b06d225b2ff8dad))


### Bug Fixes

* add the active style only to the latest clicked target ([#1142](https://github.com/subugoe/tido/issues/1142)) ([a737988](https://github.com/subugoe/tido/commit/a73798833904648822f62bb1f9abd0d4660ed8b2))
* allow default opening of Annotation Popover where there is more space for that (i.e click at a target close to bottom of panel, then it opens on top of clicked target) ([c7810e9](https://github.com/subugoe/tido/commit/c7810e9de156641feb7f92df6f122c8656f8ac57))
* prevent truncating the header title on large screens ([4aa3a0a](https://github.com/subugoe/tido/commit/4aa3a0a25940bba4e4933cf65f154e14cfb780ce))
* should not deselect annotation when opening annotations filter ([#1104](https://github.com/subugoe/tido/issues/1104)) ([5bb2712](https://github.com/subugoe/tido/commit/5bb271274395125e19c7a07aaa3c7d1b3c322295))
* show synoptic targets even when all sync targets are initially pre-opened in panels ([#1143](https://github.com/subugoe/tido/issues/1143)) ([c7eed2b](https://github.com/subugoe/tido/commit/c7eed2b4cda05b90ad87c724e25a5c0d93a9037c))


### Docs

* update redirect link ([0856c50](https://github.com/subugoe/tido/commit/0856c50d090b176cd04a8aed11a7b21f4b18264a))

## [5.0.0-beta.6](https://github.com/subugoe/tido/compare/v5.0.0-beta.5...v5.0.0-beta.6) (2026-08-03)


### Features

* add navigate to synced targets top to bottom for each pane + scroll other panels when navigate to next/prev synoptic target by arrow + implement the update of navigatedTargetNumber based on scrolling, target click ([d47fdf9](https://github.com/subugoe/tido/commit/d47fdf98149a29dba9d38a661b0f46606fcae658))
* add navigation to sync targets by arrow click ([2237d14](https://github.com/subugoe/tido/commit/2237d1444d33e2d4978c60802597ab3515ce08af))
* add panel synopsis Witness Selection in Popover ([#1088](https://github.com/subugoe/tido/issues/1088)) ([7c7eeb7](https://github.com/subugoe/tido/commit/7c7eeb72b73107c9ba70f9884e9d957aedd42a1b))
* add synopsis style to first synoptic target of text on mount + add synopsis style to the focused sync target while scrolling ([d21c18c](https://github.com/subugoe/tido/commit/d21c18c5659e388cdcf9ce4e10e1249883fcf40d))
* implement - selecting an annotation in different ways (cross ref, annotation) should first scroll sidebar to annotation if needed and then scroll textContainer to its target ([69a9009](https://github.com/subugoe/tido/commit/69a9009baf43d820d90e13a9ec0878a52dd63c3a))


### Bug Fixes

* add synopsis style (yellow color) to the target when scrolling to it and it is not selected ([5d7cb24](https://github.com/subugoe/tido/commit/5d7cb245e27798781a233afbfffa9cc5b80ee734))
* align annotation in yPos so that it doesn't overlap with its upper annotation ([#1121](https://github.com/subugoe/tido/issues/1121)) ([742884d](https://github.com/subugoe/tido/commit/742884d3f8210995bbed1cb1de5a237a5e4ea37d))
* align correctly the annotations to their targets in text when switching off another text view ([#1122](https://github.com/subugoe/tido/issues/1122)) ([65f01b5](https://github.com/subugoe/tido/commit/65f01b51506c845849eaffcceefed3a45b6e8a2b))
* clicking a cross ref in annotation referring to another annotation should scroll the text to the target ([#1093](https://github.com/subugoe/tido/issues/1093)) ([9a68199](https://github.com/subugoe/tido/commit/9a68199c7c7d653354532fe77228ed38ae2bc1b7))
* clicking a target should not show in popover annotations which do not belong to the pre-selected annotation types ([2d6d184](https://github.com/subugoe/tido/commit/2d6d184132dcbf6b39bd16ae9a11277a4f4fba15))
* clicking a target when sidebar is not opened should scroll to selected annotation ([f06f437](https://github.com/subugoe/tido/commit/f06f4378ede710862edf29b47ed7c51abd77484c))
* clicking a target which has a sidebar annotation and a synoptic target should open the popover first and a further click in annotation should open sidebar correctly incl. selected annotation ([#1138](https://github.com/subugoe/tido/issues/1138)) ([bf31921](https://github.com/subugoe/tido/commit/bf3192135850d135f2ed98e8bf623ef9aafa58a3))
* navigate to a new item should update correctly the panel's synced targets ([#1134](https://github.com/subugoe/tido/issues/1134)) (first solution) ([67e6252](https://github.com/subugoe/tido/commit/67e6252ebb84cc9ea24e38aeff42d43509083633))
* navigate to an item through manifest and item labels should remove possible originally configured selectedAnnotationId in a panelConfig ([#1112](https://github.com/subugoe/tido/issues/1112)) ([5076cc3](https://github.com/subugoe/tido/commit/5076cc3f30d254f6217610ae481fec84f81337c9))
* open the synced target in a new text view, even when its text was not visible but configured in panelViews ([#1095](https://github.com/subugoe/tido/issues/1095)) ([0c30acd](https://github.com/subugoe/tido/commit/0c30acde9cc4f837d91cfd444909ed65908de6e6))
* render text when the contentType is only MIME type ([6692e08](https://github.com/subugoe/tido/commit/6692e086c80078873eefda8661d656ebac43f2ce))
* select a target in second panel view should align the selected annotation with target ([91d5efd](https://github.com/subugoe/tido/commit/91d5efd7b7f9b73762591dfb4a67b89725c551f4))
* selecting a sync target having only one related synced target should provide correct behaviour ([#1137](https://github.com/subugoe/tido/issues/1137)) ([3170665](https://github.com/subugoe/tido/commit/31706650c8d0b92da707f9c65fe648171c464eeb))
* should not remove the synopsis style on mouse leave to a target which belongs to an active sync connection or a scrolled target ([#1129](https://github.com/subugoe/tido/issues/1129)) ([921228a](https://github.com/subugoe/tido/commit/921228adbe17c86cc9cd2985ab14b2fd8b42a3bb))
* should open sidebar on each target click ([3b811d1](https://github.com/subugoe/tido/commit/3b811d1e6b12f081f340f71a747e93c3ea583985))
* should scroll sidebar correctly to selected annotation provided in config (selectedAnnotationId) ([834bbca](https://github.com/subugoe/tido/commit/834bbca0cb76cd7696646eb59560fffe24075439))
* show correctly the text when the item contentTypes are different than the pre-configured global panelViews contentTypes ([#1092](https://github.com/subugoe/tido/issues/1092)) ([3fd56d7](https://github.com/subugoe/tido/commit/3fd56d76a52a7ac595256a19a52cfdf4592076bb))
* show the annotation types in filters for all rendered texts ([#1083](https://github.com/subugoe/tido/issues/1083)) ([0353745](https://github.com/subugoe/tido/commit/0353745945259bd77db43582cba7eb731b483558))


### Docs

* add GFL page which redirects to playground (for legacy reasons) ([557b701](https://github.com/subugoe/tido/commit/557b701e696141453fa22351a909f9e0a3a61d98))
* add URL bookmarking of config in playground ([1c2809c](https://github.com/subugoe/tido/commit/1c2809c1982f76702ac39b14c2006ca30dd669d4))


### Refactoring

* selecting an annotation should first scroll text very close to the annotation AND then scroll it very precisely vertically to the annotation (they need to be sequentially) ([65ed6b4](https://github.com/subugoe/tido/commit/65ed6b45a320029bd252c91f83fcf68785a28476))

## [5.0.0-beta.5](https://github.com/subugoe/tido/compare/v5.0.0-beta.4...v5.0.0-beta.5) (2026-06-30)


### Features

* add enable sync scrolling between panes in different panels ([#1086](https://github.com/subugoe/tido/issues/1086)) ([072b0ad](https://github.com/subugoe/tido/commit/072b0ad15f9e4bb7bb3f8f66b167ffdf8559d74d))
* add hovering for Pane/Panel Synopsis ([#1082](https://github.com/subugoe/tido/issues/1082)) ([09ae9dd](https://github.com/subugoe/tido/commit/09ae9dde95e5c2266374249d4b259294581c014e))
* add implementation of Panel Synopsis ([#933](https://github.com/subugoe/tido/issues/933)) ([622ab77](https://github.com/subugoe/tido/commit/622ab770aa39819cb826dd310b2fe1ad58408d47))
* update EUPT config ([251ca40](https://github.com/subugoe/tido/commit/251ca40cb8e81feee011b4ba21a0c7fdba94cbb9))


### Bug Fixes

* clicking at a target having sync annotations, but no other normal annotations should not produce error ([76f5b4a](https://github.com/subugoe/tido/commit/76f5b4acca4f4b5e0cd092f5753257bab9e95c8e))
* fix endless loading for list mode in sidebar, fix tests naively ([fcb2674](https://github.com/subugoe/tido/commit/fcb2674091d9829f5dd01d9f46da05f3863fdbcd))


### Refactoring

* optimise the data structure storing syncAnnotations of text to target based ([80e0461](https://github.com/subugoe/tido/commit/80e0461786f032e9cb24a862bcd509734411af55))

## [5.0.0-beta.4](https://github.com/subugoe/tido/compare/v5.0.0-beta.3...v5.0.0-beta.4) (2026-06-25)


### Features

* add loading overlay in sidebar ([c3e3416](https://github.com/subugoe/tido/commit/c3e3416daa672eca7654f5bbe7a42e6d65b6d346))


### Bug Fixes

* click outside the item label closes and resets selected things correctly, refactor panel title components to be more dumb ([#897](https://github.com/subugoe/tido/issues/897)) ([ad640e3](https://github.com/subugoe/tido/commit/ad640e38155cdc91a287852237d34656997cf3cc))
* fix "views" check when reading content state ([#1076](https://github.com/subugoe/tido/issues/1076)) ([6b37d4f](https://github.com/subugoe/tido/commit/6b37d4f7b4a97e307fb19c7660601373e140514f))
* get a target's position correctly during alignment calculation for the sidebar - fixes selecting and aligning from text ([a18632b](https://github.com/subugoe/tido/commit/a18632b7b31f665649fd2d5a760f890bde5603b6))
* update handling clicks on nested text targets ([#1018](https://github.com/subugoe/tido/issues/1018)) ([3a746d4](https://github.com/subugoe/tido/commit/3a746d47e3005e5c6298aa9ac726f92d1b68911d))


### Refactoring

* remove contentUrl ref from AlignAnnotationsList since the issue ([#1040](https://github.com/subugoe/tido/issues/1040)) was fixed differently in [#1062](https://github.com/subugoe/tido/issues/1062) ([331f3ad](https://github.com/subugoe/tido/commit/331f3ada6bb455da0cc38e743631ff980f8f8103))
* remove height calculation for sidebar content since it was not helpful ([0163ecf](https://github.com/subugoe/tido/commit/0163ecfbf0621b0e11943870a7a4479134687431))

## [5.0.0-beta.3](https://github.com/subugoe/tido/compare/v5.0.0-beta.2...v5.0.0-beta.3) (2026-06-19)


### Features

* save active content type in panel views in bookmarking ([#1050](https://github.com/subugoe/tido/issues/1050)) ([d9ef139](https://github.com/subugoe/tido/commit/d9ef139dd468cde1ef82f1787506e4f3114f252a))
* save panel views in bookmarking ([#1050](https://github.com/subugoe/tido/issues/1050)) ([2d4d0f9](https://github.com/subugoe/tido/commit/2d4d0f974b1f58cd75344d8b37f42e8196c6a135))
* scroll text to annotation's position upon selection in sidebar to align them ([#1062](https://github.com/subugoe/tido/issues/1062)) ([2f3da3c](https://github.com/subugoe/tido/commit/2f3da3c87a7428a925a52a4893f0f319a9288d02))


### Bug Fixes

* clicking at BaseItem in Annotation's Popover closes the Popover and open child annotations ([76caaae](https://github.com/subugoe/tido/commit/76caaae0bfde5c607ad89de0e1a626838e9952ca))
* fix panel views in bookmarking ([cd89b9b](https://github.com/subugoe/tido/commit/cd89b9b4cf65166cf7f99ccd7130f5ce13e09a8b))
* initialize to null selectedAnnotation when loading a new item ([13af35e](https://github.com/subugoe/tido/commit/13af35e986d435c00d04e3cdd423e41c0d1f781a))
* sync sidebar and text scroll position "manually" at while selecting from text to avoid alignment issues ([#1062](https://github.com/subugoe/tido/issues/1062)) ([6426dda](https://github.com/subugoe/tido/commit/6426dda4b41129713a5169e10cf5e2ee21bb178c))

## [5.0.0-beta.2](https://github.com/subugoe/tido/compare/v5.0.0-beta.1...v5.0.0-beta.2) (2026-06-10)


### Features

* show annotation sidebar item in annotation popover when clicking a target which is in text or in an annotation ([4845c2e](https://github.com/subugoe/tido/commit/4845c2e0c1faf7638beabcaa7d1e5927673313f2))
* show CrossRef Error when facing error when loading crossRef Information from CrossRefAnnotation ([5346af4](https://github.com/subugoe/tido/commit/5346af440ee3482dd60ebf892d7e1526f4bbe128))


### Bug Fixes

* check correctly when the cross Ref Annotation references to an annotation ([371eed3](https://github.com/subugoe/tido/commit/371eed3d55d3638043258a44292729d12a544328))
* set initial zoom of image after toggling the view on again ([#1058](https://github.com/subugoe/tido/issues/1058)) ([0e4a67a](https://github.com/subugoe/tido/commit/0e4a67a87f3c6b83cb16a719fe2661399370f006))
* should open sidebar when cross ref is opened in the same panel and referencing an annotation ([211cac7](https://github.com/subugoe/tido/commit/211cac785dd702142d71d6962046500464cec356))
* use Promise.allSettled to allow to return data for correct cross ref annotations and report errors for the non-right annotations ([737bd73](https://github.com/subugoe/tido/commit/737bd7346aa6b7f77da5fb2b2a973c964da08c91))


### Refactoring

* CrossRefItem receives annotation as prop and computes crossRefInfo itself ([b73a2e7](https://github.com/subugoe/tido/commit/b73a2e7e7dbd52de3ac1536c12f67aff294e5d9e))
* remove unused functions (getAnnotationIdsByEl, getCrossRefInfos) ([8cc3cc4](https://github.com/subugoe/tido/commit/8cc3cc41ec0161094185c9a2a272f750d4774cf9))

## [5.0.0-beta.1](https://github.com/subugoe/tido/compare/v5.0.0-beta.0...v5.0.0-beta.1) (2026-05-28)


### Features

* discover tree title even if textapiType is missing ([23f4846](https://github.com/subugoe/tido/commit/23f4846e52e40d40f29d3738af306616c686322e))


### Bug Fixes

* remove panel loading template ([f3bd11f](https://github.com/subugoe/tido/commit/f3bd11fa5978a588b0c81d33f95fdbf3e94318ef))


### Docs

* add config reference for playground ([0810e2b](https://github.com/subugoe/tido/commit/0810e2b2aeeba98cfaf2e4f69c601936e6d2b2ba))

## [5.0.0-beta.0](https://github.com/subugoe/tido/compare/v5.0.0-alpha.22...v5.0.0-beta.0) (2026-05-27)


### ⚠ BREAKING CHANGES

* upgrade TextAPI support to v2.0.0

### Features

* add active style to tooltip target on click ([#995](https://github.com/subugoe/tido/issues/995)) ([974888b](https://github.com/subugoe/tido/commit/974888b4f7af175d0faec00bf202d589d0e2e097))
* add basic support for embedded TextAPI responses ([cdfe53a](https://github.com/subugoe/tido/commit/cdfe53a11c59651402e9ad994292797434ff9ade))
* add display of only filtered annotations in Annotation Popover  ([#1021](https://github.com/subugoe/tido/issues/1021)) ([5d59fb7](https://github.com/subugoe/tido/commit/5d59fb733a29243cbd58bacb8e52705f4b2ec1b7))
* add loading state for Panel when loading data + increase the loading time to make it visible for user ([61ea035](https://github.com/subugoe/tido/commit/61ea03513a50ec9b32f4723e88a0c84cda79f3f9))
* add prevent the last pane from closing ([69ea469](https://github.com/subugoe/tido/commit/69ea46963873388f7019da86b79f89a2cb543625))
* prioritize sync annotation hover style over other styles ([5f7f32f](https://github.com/subugoe/tido/commit/5f7f32fab27c9e98a3992dd132bc04d3ae92e080))
* scroll to selected Annotation (text -> annotation, bookmarking, config selectedAnnotationId) ([01d6f4e](https://github.com/subugoe/tido/commit/01d6f4e125f8d7397e8e4b58d8ac5117d95b30cc))
* set light theme in playground ([acc0271](https://github.com/subugoe/tido/commit/acc02710b24dbd3517640c71e229a30bfa1b93c6))
* sort target popover annotations based on deepest clicked target ([b7e452f](https://github.com/subugoe/tido/commit/b7e452fd6a97946916015789222ca547f6e2d712))
* update panel shell corners, annotation footer styles, image button styles ([29c2ee5](https://github.com/subugoe/tido/commit/29c2ee54987a640ba649a2e4e9943f49fc99fa8a))
* update TextAPI types ([3b6c06b](https://github.com/subugoe/tido/commit/3b6c06b79bb72d0fba0dcea8906ec7f1611ea539))
* upgrade TextAPI support to v2.0.0 ([268332b](https://github.com/subugoe/tido/commit/268332bece62254f89019ad00d817e131300d003))
* use "annotationType" instead of "x-content-type" in annotations ([54307b0](https://github.com/subugoe/tido/commit/54307b0f3b5f2cf8a16661874e00432335a8923b))
* use "selectedIndex" and add new option for "Variant" types in annotation filters ([99ed75b](https://github.com/subugoe/tido/commit/99ed75b73ac91e1164ccd27d9689c720547a42e7))


### Bug Fixes

* adapt types according to the updated textapi types ([7e4bc3d](https://github.com/subugoe/tido/commit/7e4bc3d1d41242dbc9fdca2f92d6eecf48450061))
* add a loading UI inside Panel ([b21932a](https://github.com/subugoe/tido/commit/b21932a4c908062b57733e93b74e0b977f7f75bd))
* add annotation ids to targets correctly ([33f0cf7](https://github.com/subugoe/tido/commit/33f0cf722f8cf4d7a1099a956833f4693060503a))
* add loading when target popover data is being loaded ([b0974c5](https://github.com/subugoe/tido/commit/b0974c5df3dadc184077188893d0dac75faf39dd))
* add needed 'main-content' class in Loading container of panel ([07103aa](https://github.com/subugoe/tido/commit/07103aa1bb80bfbf37277ef4f13f7e97400b4a6b))
* add optional checking in FilterTree ([e2c4161](https://github.com/subugoe/tido/commit/e2c4161c409c109da8e7f74e5fbdf08f8f78206a))
* add try and catch while initializing App in ConfigContext ([80d2374](https://github.com/subugoe/tido/commit/80d237480dcecac81c401a319260e581a6e7dd0a))
* add try/catch in loading data in Global Tree ([229e82c](https://github.com/subugoe/tido/commit/229e82cbedc82f8be17f3beacec482fcc95fdaeb))
* add visible padding between container and image in ImageTextRenderer ([b1def2f](https://github.com/subugoe/tido/commit/b1def2fcbb623800fb5b40cab402a975a3e35c15))
* allow the cross ref data (even wrong) to be returned and then handled in CrossRefItem component ([6578fb6](https://github.com/subugoe/tido/commit/6578fb6c50d05500a7a5b75c5150a5969e6a1ba0))
* avoid adding annotation ids multiple times to hoveredAnnotations ([33d02cc](https://github.com/subugoe/tido/commit/33d02cc7a0273c2dfe087ef72554ed972879757a))
* check whether Sidebar El exists before assigning styles on that in panelResizer ([ea39e3e](https://github.com/subugoe/tido/commit/ea39e3e2e509c5c092fb757301c52ed672ad03b8))
* clicking at a sidebar annotation in annotation popover should scroll in sidebar to selected annotation ([467b061](https://github.com/subugoe/tido/commit/467b061f41ac911ca1461c513a0041d677f44b03))
* **CrossRef:** restore checking the existence of target in text ([cf1cbd2](https://github.com/subugoe/tido/commit/cf1cbd277733bca91beb1584ce046176f9bd440a))
* do not include Cross Ref in Annotation filters ([a0e9714](https://github.com/subugoe/tido/commit/a0e97148ca871f11223104749d71282de78fbcb5))
* exclude correctly crossRefAnnotations from the Annotations containing text ([8c2aee3](https://github.com/subugoe/tido/commit/8c2aee3dec4ed5458636d5e3931306761f1d0348))
* fix bookmarking ([8c23bf4](https://github.com/subugoe/tido/commit/8c23bf4ac6cb07e28881a5cc9c0b87c7daaf231a))
* fix getting collection slugs ([278b4a0](https://github.com/subugoe/tido/commit/278b4a0eb44f1e5fb2fcc62b02cf908437ae45f4))
* fix left-over hover highlighting on mouseleave of nested annotations ([cdbc718](https://github.com/subugoe/tido/commit/cdbc7187a1cf351ca1c48d3d84fee1bf1eb44cae))
* fix sidebar scrolling errors when there are configured tooltip annotations ([c144beb](https://github.com/subugoe/tido/commit/c144beb537edbeeca535a7c6025f9f1d0120df07))
* hide annotation popover on text scroll ([54dc541](https://github.com/subugoe/tido/commit/54dc541d6ab098df1cee0f575d07fdeeb2c8e6ec))
* highlight again targets of Variant and reshow the variant annotations when reselecting it in multiple filters ([d48587f](https://github.com/subugoe/tido/commit/d48587f68b3ed293c7da271e6fa87a40d1de895c))
* improve annotation filters config validation and update MHA config ([6b8c04d](https://github.com/subugoe/tido/commit/6b8c04d9cc8cd5ba217880684a1472756faa95ed))
* improve sync target scrolling ([0b880b4](https://github.com/subugoe/tido/commit/0b880b4841e9045f71816cac260de395c6d8d45b))
* include bottom zone at sync scrolling when the text is reaching it's end ([06dd107](https://github.com/subugoe/tido/commit/06dd107329dd782cb5911aab4c16ff4846b13ccb))
* keep old values for active content type and showSidebar at item switch ([5b75452](https://github.com/subugoe/tido/commit/5b75452a2e8538b5d803651c172694626c6704f4))
* on panel update always load new content types from item ([d1c812e](https://github.com/subugoe/tido/commit/d1c812e28c50be8e396b815cb2c8734b6b128eb3))
* open annotation popover when clicking a cross ref link ([81e9250](https://github.com/subugoe/tido/commit/81e9250e7b4d13391a1151695d23c64eea0beebb))
* open initially the first content type for the text pane (add activeContentType) to panelView ([5fae1e2](https://github.com/subugoe/tido/commit/5fae1e2ec2d64cc6a195b0faa34349cdbc2a1050))
* preserve the selected views in a panel when toggling some off and navigate to a new item ([4895a9e](https://github.com/subugoe/tido/commit/4895a9e44386a61ded855e16e1b844bb70ff0592))
* prev item button ([9377b47](https://github.com/subugoe/tido/commit/9377b47cb36f10cfcada06077eafa22f4f420dd5))
* reinitialize Panel once we click retry button on error state ([1407a10](https://github.com/subugoe/tido/commit/1407a10ae6035ccab102c6d75ee2c71a1df5e819))
* remove sidebar border when closed ([89722bf](https://github.com/subugoe/tido/commit/89722bf4e2aac1e81c45701d4162b42d176345c3))
* resolve HTML console errors during annotation popover rendering ([b13e608](https://github.com/subugoe/tido/commit/b13e608ac592a6f53df3d41c1e5b12219d6e3fe9))
* should not render cross ref annotations ([1fe35a7](https://github.com/subugoe/tido/commit/1fe35a71ddc6480afacbb826810126ebf2565ada))
* show single tooltip annotations again ([bdd0888](https://github.com/subugoe/tido/commit/bdd08882840e93c5de9da5b83c9f69411dabfcf1))
* show visible panes with same width AND prevent them from overlapping each other ([f4447a7](https://github.com/subugoe/tido/commit/f4447a7f65b78a9efedc30ac921cd05442044b84))
* sync sidebar with scrolled text in the right time - after the height of sidebar is now scrollable AND align sidebar with the respective text pane ([1f588c3](https://github.com/subugoe/tido/commit/1f588c3d23adcddc6fd0793318d61de72d0ccc51))
* update header styles on mobile screens ([9347a49](https://github.com/subugoe/tido/commit/9347a49ee6076e22544a562e8ff72883c3657e7a))
* update selection color in playground editor ([6020d2b](https://github.com/subugoe/tido/commit/6020d2b0795dd6a23890ed832ce34d22e93a194c))
* use "div" instead of "body" as root element for texts ([32a92f7](https://github.com/subugoe/tido/commit/32a92f73e2bac54a4cbfeb9785d59533fc39090c))


### Docs

* add "api" folder to preview command, add example data selection to playground ([27aa530](https://github.com/subugoe/tido/commit/27aa5308a26feba7f5d348dfbaf72518c4a49417))
* add first implementation of the TIDO Playground ([a513ecb](https://github.com/subugoe/tido/commit/a513ecb56e9f06e992b7b10f0ad3656bfb9b7d9e))
* copy example api in github pages ([71415e4](https://github.com/subugoe/tido/commit/71415e4f26c04ac8884102892e06d9a6aab58a30))
* update BDN and MHA configs ([6fc3803](https://github.com/subugoe/tido/commit/6fc3803a269de671d79ef8a8c2085310f8d5f50f))
* update playground ([78c4194](https://github.com/subugoe/tido/commit/78c4194016650a9c016ad12cd1b0256ef3489bee))
* update playground ([592b394](https://github.com/subugoe/tido/commit/592b3942643998f34b1c6003c89a0f8f382e01ff))
* update playground - add config reference, add TACOS collections ([cdd0825](https://github.com/subugoe/tido/commit/cdd08255396a8fd6a3e3c7218ddac90e1d8b5f42))


### Refactoring

* check whether the referenced target exists in text ([6839394](https://github.com/subugoe/tido/commit/6839394b14dd8cea83b5bca8cb06261ac758bdac))
* move loading to panel content body ([8a7733b](https://github.com/subugoe/tido/commit/8a7733bd50867b6639e7f987830c62af9bfbed40))
* retrieve better crossRefAnnotations ([918d1ce](https://github.com/subugoe/tido/commit/918d1ce34b98faf70cf805ac771b194983d0cb8b))
* retrieve target.source using getSource method ([85d3e8f](https://github.com/subugoe/tido/commit/85d3e8f5faf2af9321c40ec5a5b674e597d51bc2))
* update file and directory structure ([75aa6cb](https://github.com/subugoe/tido/commit/75aa6cb177249d866ece814ed53f9c3e3f6c4543))
* use paddingTop prop directly as value in GenericTextRenderer ([097c4a1](https://github.com/subugoe/tido/commit/097c4a161d0a0bc76fcdc66b46513e202eab7a35))

## [5.0.0-alpha.22](https://github.com/subugoe/tido/compare/v5.0.0-alpha.21...v5.0.0-alpha.22) (2026-04-21)


### Features

* add Action Areas in target tooltip [#994](https://github.com/subugoe/tido/issues/994) ([b713d55](https://github.com/subugoe/tido/commit/b713d55a66ce74d61c75502208b7aef2af3ee748))
* add panel view synopsis - read sync annotations from collection and synchronize them on hover and scroll ([7cc05a5](https://github.com/subugoe/tido/commit/7cc05a52c45a36d58e0d18c8165fa9938798e82a))
* add target-based synced scrolling in text when scrolling the sidebar ([a28a46a](https://github.com/subugoe/tido/commit/a28a46a389794c72929583271e995b33748b4599))
* update generic tooltip and cross ref design ([c4f0ef5](https://github.com/subugoe/tido/commit/c4f0ef56e517c975e0af75d8168953b4d1295b1c))
* update tooltip annotation design ([3479043](https://github.com/subugoe/tido/commit/3479043cb8518491f4e9325ff7ece25e6e798275))


### Bug Fixes

* add null check to scrolling function ([53f4862](https://github.com/subugoe/tido/commit/53f4862b724f3557c4cf02ba4fc382ebf5376038))
* improve design in TooltipAnnotation ([ac7325d](https://github.com/subugoe/tido/commit/ac7325d2509e8b2311f2aebadf307f50d13f84ff))
* scrolling in panel view synopsis ([15972f6](https://github.com/subugoe/tido/commit/15972f6d36285e2f4026a8c8285163eaa11b86ff))


### Refactoring

* move constants to separate file ([ca72296](https://github.com/subugoe/tido/commit/ca722961c5ff802431d4ea91e6ffc17380ea3c7a))

## [5.0.0-alpha.21](https://github.com/subugoe/tido/compare/v5.0.0-alpha.20...v5.0.0-alpha.21) (2026-04-17)


### Features

* Implement cross ref in annotations and in text with the new cross ref data structure ([db07f3a](https://github.com/subugoe/tido/commit/db07f3a85f07ca6ef5138cea3026b80d3f51267a))
* show annotation if at least one witness is selected in filters (again), show only filtered witness chips ([8fe7a6f](https://github.com/subugoe/tido/commit/8fe7a6fafe46b31a7ebcdbb2a2338fe944b37539))


### Bug Fixes

* fix mouse leave outside of text at annotation targets ([5a3acd2](https://github.com/subugoe/tido/commit/5a3acd21d94c8ceb08a129280fbc647aa5be2350))
* remove element from `èlements` in AlignAnnotationsList, when target is not found ([c8658aa](https://github.com/subugoe/tido/commit/c8658aae981e1f0521899f5ee9c5e6c6db842897))


### Refactoring

* deal with onClickTarget in GenericTextRenderer ([71efa16](https://github.com/subugoe/tido/commit/71efa1607a88d7bf8418432720c4138b5303afe6))
* generalize the text rendering further ([9956e05](https://github.com/subugoe/tido/commit/9956e0527540a8a5b2118fcf4f521118bcdf9ca0))
* GenericTextRender which highlights targets and takes care of useEffect hoveredAnnotations ([d4d7783](https://github.com/subugoe/tido/commit/d4d7783a6ad77341594a97eb9e4396f79ce82518))
* restore 'target' as Element instead of string in MatchedAnnotationsMap ([6e16177](https://github.com/subugoe/tido/commit/6e161775a13796306719120a1dc9ebc9b3e20f14))

## [5.0.0-alpha.20](https://github.com/subugoe/tido/compare/v5.0.0-alpha.19...v5.0.0-alpha.20) (2026-03-30)


### Features

* add "showContentTypeToggle" config option ([22387f9](https://github.com/subugoe/tido/commit/22387f94fd9f8804a3065697ca378757246f0c1a))
* add "views" to panel config to override the global "panelViews" option ([3727931](https://github.com/subugoe/tido/commit/372793165b17289a4e10b419e042f0381a722c7a))
* add dark theme annotation colors ([4f5918d](https://github.com/subugoe/tido/commit/4f5918d694af02d97af19f865713a2bea7d79815))
* implement annotation bookmarking, add "selectedAnnotation" and "showSidebar" to panel config ([e74dace](https://github.com/subugoe/tido/commit/e74dace148699496e09adaa3e8a29cfea8c89ca9))
* omit active content type display in toggle when only one available ([0735bf4](https://github.com/subugoe/tido/commit/0735bf4972df480c0568832edb6037628b5fad79))


### Bug Fixes

* panel loading without pre-configured panel views ([19ce5a9](https://github.com/subugoe/tido/commit/19ce5a90d3a5ee598ee8419066fc7ba5c8208f04))
* preserve panel state during navigation ([f05c2cb](https://github.com/subugoe/tido/commit/f05c2cbe4a77df3a682c9b90bb9aa91c843f92a1))
* remove hover style only from the current target ([e6d279e](https://github.com/subugoe/tido/commit/e6d279eb4a933e8a54ffc725a9d2d97f477ad44b))
* remove padding top from text if no content type toggle is visible ([fa3a4c4](https://github.com/subugoe/tido/commit/fa3a4c4009ba4c79cc3817cf98b5a5b18ef0f36d))
* set main content width without "jumping" when resizing ([a9853f4](https://github.com/subugoe/tido/commit/a9853f462a9ea5970fa5f18b5b1f2b24e15c5142))
* update or open panels correctly when coming from a cross-ref link, refactor active content type setting ([2dfc953](https://github.com/subugoe/tido/commit/2dfc953d52bd04abc1c2e3edcdf3c40f7cbb9557))
* use configuration of annotation types correctly ([0016062](https://github.com/subugoe/tido/commit/00160626cd273721d55310ce4d475a1a92e5fd9f))
* visibility of separation borders while loading ([80b0161](https://github.com/subugoe/tido/commit/80b01619e786551c1d8be966d2ff40be42bc65bd))


### Docs

* sort config key alphabetically in README ([e89fbac](https://github.com/subugoe/tido/commit/e89fbace3699d2b2473d998f197d2fde0c8d5050))
* update panelViews config in README ([d1740ef](https://github.com/subugoe/tido/commit/d1740efa1d905962648b75fb532a466e0a403d51))


### Refactoring

* detach annotations from PanelState, rename annotationsOpen to showSidebar ([875a4b4](https://github.com/subugoe/tido/commit/875a4b465dfa81a36c5590494c5fb50e22810215))
* move selectedAnnotation to PanelState ([7ea2f5c](https://github.com/subugoe/tido/commit/7ea2f5c15a05f8df8299b9989fbb667b521ea363))

## [5.0.0-alpha.19](https://github.com/subugoe/tido/compare/v5.0.0-alpha.18...v5.0.0-alpha.19) (2026-03-23)


### Features

* add implementation of Annotations in Annotations in List Mode ([db76f7e](https://github.com/subugoe/tido/commit/db76f7e13478aeff196a22cf6e6ccc94570b05c6))
* add rounded corners to annotation targets ([f86670a](https://github.com/subugoe/tido/commit/f86670abb01cdbef164d8ccf06e3254d53facf2d))
* add theme switch programmatically  ([#952](https://github.com/subugoe/tido/issues/952)) ([18f0fae](https://github.com/subugoe/tido/commit/18f0faee33a5d798f997c2016bff3f94eac7dc2b))
* expand/collapse properly nested annotations in Align Mode ([50939b2](https://github.com/subugoe/tido/commit/50939b2c85bcacf65284911109dfc42dc9cae34a))
* resolve annotation filter issues ([#969](https://github.com/subugoe/tido/issues/969)) ([760ebb6](https://github.com/subugoe/tido/commit/760ebb6decf0dff20e0ca32d93690d7d6217409f))


### Bug Fixes

* check correctly if we are clicking on AnnotationEl ([8efc9fc](https://github.com/subugoe/tido/commit/8efc9fcea9ebdbd39b3900f0100761bce5f422a0))
* keep mounted instances when toggling views ([0f4a287](https://github.com/subugoe/tido/commit/0f4a2877350ade58d9e2f3ab2c72947fab6c0c00))
* make smaller design of View More button ([fcd03c0](https://github.com/subugoe/tido/commit/fcd03c08a1f71b9ef2f0e6782bdf5e5935fda936))
* prevent error state in TextView when toggling after selected annotation ([1bba2b0](https://github.com/subugoe/tido/commit/1bba2b097ecbc9b46b429c15f37d0ee8919b4b29))
* remove disabling of metadata button in panel header ([23c68ac](https://github.com/subugoe/tido/commit/23c68ac97026337dad646961a00c2cd0dcbff281))
* restore transition of Annotation ([8ab16f6](https://github.com/subugoe/tido/commit/8ab16f640654a77491be3556012084bc0cea020f))
* show complete first-level annotation even when expanding a nested annotation within it ([5a8bab4](https://github.com/subugoe/tido/commit/5a8bab4001c9687ebe8f0044eb0645194cd9a44b))
* show View More button when the annotation body threshold is exceeded ([4dee527](https://github.com/subugoe/tido/commit/4dee5275bb0ba2410529b58d06ba9223e7456855))
* use type value from annotations config in Annotation items ([9be003f](https://github.com/subugoe/tido/commit/9be003feb6acc9d50ba42daff9c1208c3f6cb61a))


### Refactoring

* create function renderViewButton to render 'View More' or 'View Less' Button ([f44b3a7](https://github.com/subugoe/tido/commit/f44b3a78873dc84c2e83b7e3cd023f34e28b4ad2))
* improve code in AnnotationFooter regarding expand/collapse ([1604472](https://github.com/subugoe/tido/commit/16044727434780f8605d7078f0546d50a67f1cb6))
* use native resizing of sidebar instead of nested Allotment panes ([6f21bf9](https://github.com/subugoe/tido/commit/6f21bf99c43c36d944dae3c9a379f7b6b1a3dfe1))
* use visible state to toggle panel views instead of re-mounting ([623005b](https://github.com/subugoe/tido/commit/623005b7f90fe7ef961cf6d350e9d8162b85a4ad))
* use visible state to toggle panel views instead of re-mounting ([5463d3e](https://github.com/subugoe/tido/commit/5463d3e58fbd5da3040c0ed427303196b19cda47))

## [5.0.0-alpha.18](https://github.com/subugoe/tido/compare/v5.0.0-alpha.17...v5.0.0-alpha.18) (2026-03-04)


### Features

* add onReady public API when data are loaded  ([9ecb73f](https://github.com/subugoe/tido/commit/9ecb73f48e9a69cab3ee72293dfc7bc18654045f))


### Bug Fixes

* avoid unnecessary collection requests on panel updates ([d844728](https://github.com/subugoe/tido/commit/d844728dad0a771ce34a36a8a474430411ab12cf))
* debounce annotation filter checkbox and perform safer updating of the state ([5a746a3](https://github.com/subugoe/tido/commit/5a746a3056b5a1cba55ad7d62768f6db3846cc2a))


### Docs

* add CITATION.cff ([6b028dc](https://github.com/subugoe/tido/commit/6b028dc462e879777f0e7d12aaf97fca5ea640c5))


### Refactoring

* fix TypeScript issues, add typecheck command ([bd945b0](https://github.com/subugoe/tido/commit/bd945b02494f82ed1da132386c20e120d6d9cdf4))

## [5.0.0-alpha.17](https://github.com/subugoe/tido/compare/v5.0.0-alpha.16...v5.0.0-alpha.17) (2026-02-27)


### Features

* add config for annotations mode [#929](https://github.com/subugoe/tido/issues/929) ([93afb76](https://github.com/subugoe/tido/commit/93afb76d516875d7bd77b9240a4d0daee5ff8c68))
* add extended split views, remove old panel modes ([94231f7](https://github.com/subugoe/tido/commit/94231f74e81c3ecd2ee93e484e5e17c35fbbc5dc))
* allow using IIIF Images ([00690ea](https://github.com/subugoe/tido/commit/00690ead1db8abc9914ac6e921193e9443d0ec1d))


### Bug Fixes

* discover content types for text without config ([f0c1a59](https://github.com/subugoe/tido/commit/f0c1a59c66b7a96fbe6aa702eae8098639708415))
* filter variants correctly based on witnesses selection ([96aa5dd](https://github.com/subugoe/tido/commit/96aa5dd80c2f1514fd61d41e7fd7711d105f840f))
* fix alignment of annotations ([f41ce8f](https://github.com/subugoe/tido/commit/f41ce8fec322912c57f5f69b6a0bf4d67d52f237))
* fix removing text hover style on mouse leave ([750f45b](https://github.com/subugoe/tido/commit/750f45bdc7536ab3053dd111c71f871782624de2))
* fix switching content type ([b9e8302](https://github.com/subugoe/tido/commit/b9e8302082ecfec5516d4a05260bf6e6f4ff7ad0))
* prevent circular matchedAnnotationMaps on empty local map update ([a5359c3](https://github.com/subugoe/tido/commit/a5359c31b090c13c62d08bf6f7848d42df8aec71))
* reload texts correctly at toggling with a selected annotation ([59a9fd4](https://github.com/subugoe/tido/commit/59a9fd4dabba9c09e60d7695d9acaa71f04138fa))
* show "Variant" annotations again when checking the filter if no filters config was provided ([89cb34a](https://github.com/subugoe/tido/commit/89cb34addd25a9dab98e90c6dc8ff7ec7135dc22))
* update annotations when a view is toggled ([15c2cd9](https://github.com/subugoe/tido/commit/15c2cd98c4ea5da1361f6eabba79c59b34caeb32))
* update colors of selected and hovered annotation in the text for better contrast ([9b0574d](https://github.com/subugoe/tido/commit/9b0574d34506d96c51beb033628c8db8a416b842))


### Docs

* update README with AnnotationsMode config ([#942](https://github.com/subugoe/tido/issues/942)) ([90619cf](https://github.com/subugoe/tido/commit/90619cf09b802e3b8e958c6d2584569258cc709b))
* update README with panel views config ([4e4b070](https://github.com/subugoe/tido/commit/4e4b070dd07b451fd2775d38b2c697c8ec225b9f))
* update toc ([ba6d187](https://github.com/subugoe/tido/commit/ba6d187e4a44b6b37b8237877e83b26d17583dcf))

## [5.0.0-alpha.16](https://github.com/subugoe/tido/compare/v5.0.0-alpha.15...v5.0.0-alpha.16) (2026-02-12)


### Features

* add handle long annotations ([1f0f665](https://github.com/subugoe/tido/commit/1f0f6651e67a41faba9ebdabbc3e1876566802f6))
* add scroll to selected annotation on target click ([c7adcf0](https://github.com/subugoe/tido/commit/c7adcf0ad594c758287f4aa085b45818936a6beb))
* implement annotation filters with configuration ([94ff3cf](https://github.com/subugoe/tido/commit/94ff3cf85c215a3ea8715c287ba156fcfb2869a9))
* use secondary color, update muted and accent colors ([2e83d83](https://github.com/subugoe/tido/commit/2e83d832f146ada95f2c7a000f169a5eaa111684))


### Bug Fixes

* add scroll to annotation filter tabs ([f01714f](https://github.com/subugoe/tido/commit/f01714f44e0e9024a9792f84a633444d7024c0c6))
* enable scrolling of sidebar in Aligned Mode, disable it in List Mode ([0ab20e1](https://github.com/subugoe/tido/commit/0ab20e1e8a5a1f25ab8307818574f4e48d6adaff))
* fix checked state issues at annotation filters ([70b5731](https://github.com/subugoe/tido/commit/70b5731fb7b90f05d07dcfca43046ef6d5ff027b))
* hide global tree after collapsing it to prevent interactions with it ([8301b0c](https://github.com/subugoe/tido/commit/8301b0c970ea0f09bf797f55696482d3b9111b87))
* improve annotations config validation, hide types display when there is only one at filter node, set width fit on filters popover ([189fcb6](https://github.com/subugoe/tido/commit/189fcb624d60efdca23247c8231eeabcabed304b))
* remove bug with next manifest button ([5da0fa7](https://github.com/subugoe/tido/commit/5da0fa779707d42cc2924d87887e75a0667e40e1))
* remove faulty indentation of annotation filter items ([5a14cc0](https://github.com/subugoe/tido/commit/5a14cc08029e206fac7264a7f9c2be7dc2c9c047))
* scroll accurately to any target (nested or not) in textContainer on annotation selection in ListMode ([c45c6a6](https://github.com/subugoe/tido/commit/c45c6a66f7266850bf859e90f4b75e5cd9ba0f5e))
* set fixed width to annotation filters ([626b2db](https://github.com/subugoe/tido/commit/626b2dbc9253241b6410142a64d9a7f058d27c9d))
* show correctly image when switching from text to image containing mode ([d0deafc](https://github.com/subugoe/tido/commit/d0deafcedf28dd87055335e4aee88fb86a8ecbc4))
* update unconfigured annotation filters on item change ([d098f86](https://github.com/subugoe/tido/commit/d098f86bb36ca1cb6d2180b8839d2471b0c8b8fe))


### Docs

* add annotations docs to README ([2f59877](https://github.com/subugoe/tido/commit/2f5987701732e7db8b5b6e4979d3fbd0be74db27))


### Refactoring

* fix and refactor some minor comps ([d41907f](https://github.com/subugoe/tido/commit/d41907f9cea3f9b6aa7198cafca3227d71477b3b))
* include start and stop scroller in AlignAnnotationsList Component ([9bc2675](https://github.com/subugoe/tido/commit/9bc2675993709fd0b02a52b84ae62728b9c9f169))
* use "aligned" instead of "align" in annotation modes, update README ([da96da5](https://github.com/subugoe/tido/commit/da96da5d7913191ebd6de8593cdeb55da4570511))

## [5.0.0-alpha.15](https://github.com/subugoe/tido/compare/v5.0.0-alpha.14...v5.0.0-alpha.15) (2026-01-14)


### Features

* add nested annotations and allow (hex, rgb, hls) values to primaryColor ([35f677b](https://github.com/subugoe/tido/commit/35f677b303779db0d3d5533e9578d972d994936c))
* add oklch format to config value for primary color ([3d4d3f1](https://github.com/subugoe/tido/commit/3d4d3f1c9ee08ac14773a61b39d2152190480599))
* allow "target" attribute at text sanitizing ([cb1c80e](https://github.com/subugoe/tido/commit/cb1c80e601d4c0a40d04a3a51af52b0fda7095d5))
* extend TextAPI item validation ([8473364](https://github.com/subugoe/tido/commit/847336438edb9c02343714d1e3af838a7621e136))
* redesign panel header to be more compact, add manifest navigation buttons ([e7ad8f4](https://github.com/subugoe/tido/commit/e7ad8f4230aa3d20769830fbf18afb59dcfe35bd))


### Bug Fixes

* apply default annotations mode from config ([4e30c9d](https://github.com/subugoe/tido/commit/4e30c9d5166436be3926853f041277f2a4bc61b6))
* text view loading spinner position ([a1efcb2](https://github.com/subugoe/tido/commit/a1efcb25a5efead44e93799eea73d5f6fd0b1377))


### Docs

* update README ([60f2e3f](https://github.com/subugoe/tido/commit/60f2e3fe7af72e929b454185497d582b54b7f122))

## [5.0.0-alpha.14](https://github.com/subugoe/tido/compare/v5.0.0-alpha.13...v5.0.0-alpha.14) (2025-12-16)


### Features

* add close panel and retry buttons to panel error ([5d1ec2b](https://github.com/subugoe/tido/commit/5d1ec2b3bacd859577ca1b453aed48162badc00d))
* omit content type in cross ref popover when there is only one available ([ac40423](https://github.com/subugoe/tido/commit/ac40423d9035b67a80724d83a989ec1ab9a2bc7d))
* switching to new item should place text scroller to top of text ([5cbe7d2](https://github.com/subugoe/tido/commit/5cbe7d25bb7efeeefe5dfffda25c64558330e88b))
* update panel config by using manifest/item IDs and content type values instead of indexes ([361184b](https://github.com/subugoe/tido/commit/361184bc7268fbafc4b6e60af96d8a85076937d8))


### Bug Fixes

* add loading app loading spinner ([32de5c0](https://github.com/subugoe/tido/commit/32de5c00e09643d216e9f30e0cd4ee8e7bf1eb18))
* fix image view width ([c65888d](https://github.com/subugoe/tido/commit/c65888dc9a216f9373a1ec4ef1823ecc1ba8d404))


### Docs

* update README ([cf5e73e](https://github.com/subugoe/tido/commit/cf5e73eae1f85a0147b10ed1350a3002ce0851f7))


### Refactoring

* reorganize ConfigContext by initializing app in a useEffect and call 'mergeAndValidate' without a promise Cache mechanism ([5b29828](https://github.com/subugoe/tido/commit/5b29828fcf194d5259c1d3d6b47a1b5299548267))

## [5.0.0-alpha.13](https://github.com/subugoe/tido/compare/v5.0.0-alpha.12...v5.0.0-alpha.13) (2025-11-27)


### Features

* add selections marks in tree ([bafcc79](https://github.com/subugoe/tido/commit/bafcc79e931781e909ee05496bfd5e77e30fc83b))
* add sidebar loading state ([063fba2](https://github.com/subugoe/tido/commit/063fba2231b1be463ae6272b9de2200293ef3039))
* make content type display in cross ref popups translatable ([1480e7c](https://github.com/subugoe/tido/commit/1480e7c80a24cc21a7cb9334826d24ee9d08b098))
* scroll to text target when selecting an annotation ([e947662](https://github.com/subugoe/tido/commit/e947662c2a787a7852fccb3449988e5cc051a827))


### Bug Fixes

* align vertically the 'opened' icon in tree node ([e7e9646](https://github.com/subugoe/tido/commit/e7e9646668a1d9d2de71b2c95352c0b0259a4db2))
* diplay loading in cross ref popovers correctly ([d8aa3b7](https://github.com/subugoe/tido/commit/d8aa3b70ef05f7a8d3bdd994c6ef3602a20375ea))
* panel label resize dependant on main pane size, not on whole panel size ([054bd9c](https://github.com/subugoe/tido/commit/054bd9caee73f43c8e3f5a69d05a824e07f9dbdc))
* prevent overflow of content inside tree selection ([af75ba7](https://github.com/subugoe/tido/commit/af75ba78a18396928ac150123f6351009105e284))
* render inner HTML of cross refs as HTML elements, fix opening different item in same panel ([312c41c](https://github.com/subugoe/tido/commit/312c41c56870069756fd977bff26a8a1e17447cd))
* reset sidebar view when switching items, improve sidebar error handling ([1d37856](https://github.com/subugoe/tido/commit/1d37856365534c7881521fd71bbb45ebe4b15725))
* show better error message for wrong collection URL ([64732b5](https://github.com/subugoe/tido/commit/64732b51e94458055aaba52057850ef16d9158b3))
* show cross ref in cross ref nodes ([41fd6b3](https://github.com/subugoe/tido/commit/41fd6b3f27ea6989fff38c82215282d5d7a11414))
* update tree node tooltips and styles, set selection mark color to primary ([b9b41c9](https://github.com/subugoe/tido/commit/b9b41c9a18342c4c200a16b667a726f7b6812d0b))


### Refactoring

* move CustomError to separate file to prevent hot reloading issues ([9dd72da](https://github.com/subugoe/tido/commit/9dd72da7e03c714a9c724fd778d2b55cdd09fe57))

## [5.0.0-alpha.12](https://github.com/subugoe/tido/compare/v5.0.0-alpha.11...v5.0.0-alpha.12) (2025-11-13)


### Features

* add empty and error state within the sidebar instead of toast, always keep the sidebar toggle enabled ([62ea88b](https://github.com/subugoe/tido/commit/62ea88b3bc4f584303424ae5c7b5a6dbfdf4d42d))
* add multiple-annotations target selection  ([47483b5](https://github.com/subugoe/tido/commit/47483b5ce987f17d2bfa872d43dc810e8ff4bc89))
* add resizable panes for every panel content element, remove old sync panel feature ([2aa5a86](https://github.com/subugoe/tido/commit/2aa5a8607c196be4619a4d5a4ebf72e5d8aedb1c))
* add support for new content type header ([5619086](https://github.com/subugoe/tido/commit/5619086bcfd3f5b8a70dd7dd85207428fb91e4f4))


### Bug Fixes

* enable text scrolling in annotation list mode again ([fad0b21](https://github.com/subugoe/tido/commit/fad0b21764ca6df4f5f58efe6110e144dee91776))

## [5.0.0-alpha.11](https://github.com/subugoe/tido/compare/v5.0.0-alpha.10...v5.0.0-alpha.11) (2025-11-03)


### Features

* show annotation loading errors in toasts again ([c7aa2d8](https://github.com/subugoe/tido/commit/c7aa2d82fbeadf429484dea226d6540e825af9b5))


### Bug Fixes

* prevent double init of panel at navigation buttons ([4cd9e96](https://github.com/subugoe/tido/commit/4cd9e96f3d4d667507ad0eb7479ab6c8e915183c))

## [5.0.0-alpha.10](https://github.com/subugoe/tido/compare/v5.0.0-alpha.9...v5.0.0-alpha.10) (2025-10-30)


### Features

* add and fix loading state in image and text views ([bd91a38](https://github.com/subugoe/tido/commit/bd91a383f7f5a48f5e6ed2e4de7a8d3cc4df7eb7))
* add first implementation of bookmarking ([03ee825](https://github.com/subugoe/tido/commit/03ee825d05bb664ed763c2e05f59973424868b3f))
* add general panel error component, catch panel init errors ([#812](https://github.com/subugoe/tido/issues/812)) ([402ab99](https://github.com/subugoe/tido/commit/402ab9981b36196eccad12bc1057fe04ebde98d6))
* clicking Cross Ref link should either display the opening selection options or an error view ([ff0337c](https://github.com/subugoe/tido/commit/ff0337cc7a1b3a2b1d41325e44e699b66347c8f8))
* export encodeState and decodeState to the bundle ([f64c9d5](https://github.com/subugoe/tido/commit/f64c9d55e0a1e8cd31d6afd4e1a56649910f4782))
* remove annotation hints ([4ea340f](https://github.com/subugoe/tido/commit/4ea340f3c13e66a06938a1b8474f50394bba5326))
* subtract annotation sidebar from initial panel width, so it fits the container when opening iz ([fce3340](https://github.com/subugoe/tido/commit/fce33405d4a06873b9ff9d9eb873285d47a96f5f))


### Bug Fixes

* open correctly the selected mode when create a new panel ([02c4d95](https://github.com/subugoe/tido/commit/02c4d958e5428e0104e1bf983b3fd7744d4c5374))
* prevent text loading screen to overflow ([d3676a7](https://github.com/subugoe/tido/commit/d3676a7010c30e2ca0681a9eda41752f5f7afedf))
* reset error state on TextView on item change ([a89f160](https://github.com/subugoe/tido/commit/a89f160f753e8b9a84e58cddeaa8e0cfead3e5bd))
* set max width to manifest/item label popovers ([a0c4eca](https://github.com/subugoe/tido/commit/a0c4ecac319b37a4a61e951ede9b556a44aa4afc))
* show panel error on manifest/item label navigation when failing to find manifest/item ([31c6d05](https://github.com/subugoe/tido/commit/31c6d057455a144c48054983f9195450fc570c52))


### Docs

* update README, add embed example ([0320b80](https://github.com/subugoe/tido/commit/0320b80248dc63473cea68a9dcfc788513e4d0b7))


### Refactoring

* TextRenderer is now using JS native DOM manipulations instead of generic React components ([7568b1f](https://github.com/subugoe/tido/commit/7568b1fcb35f30d6d130aea7f60d724e2d901b20))
* use mouseenter and mouseleave instead of mouseover in text hover ([e1edce7](https://github.com/subugoe/tido/commit/e1edce71de58a64c23cba081dad2e27acea1a822))

## [5.0.0-alpha.9](https://github.com/subugoe/tido/compare/v5.0.0-alpha.8...v5.0.0-alpha.9) (2025-10-08)


### Features

* add an error node on api request failure in tree (collection or manifest) ([a284768](https://github.com/subugoe/tido/commit/a2847688674450b9fa8026dd2c40396a37ec93d7))
* deselect annotations on target/Annotation deselection and on outside click ([908b728](https://github.com/subugoe/tido/commit/908b728b49cb7e200c22a99f84cb0c90a430d6a6))


### Bug Fixes

* elevation hierarchy for backgrounds and hover effects ([0dfb713](https://github.com/subugoe/tido/commit/0dfb71356eb9c6158eda97134ee0072658946e7e))
* keep track collections by their id and not by slugs - fixes loading of nested collections ([fff0fde](https://github.com/subugoe/tido/commit/fff0fde2e97084a953f1efab6e4b8763c300937b))
* remove 'item' key from item label in Panel ([483690e](https://github.com/subugoe/tido/commit/483690e7a060c869cf0243c56e5ef9645a83a688))

## [5.0.0-alpha.8](https://github.com/subugoe/tido/compare/v5.0.0-alpha.7...v5.0.0-alpha.8) (2025-09-25)


### Features

* add List Mode of Annotations ([00e179a](https://github.com/subugoe/tido/commit/00e179aaa38c09784c586ec07aa1c2bd48097738))
* show tooltip at annotation sidebar toggle ([63f5c17](https://github.com/subugoe/tido/commit/63f5c176b78da6a4de844122098f650d41cb4249))


### Bug Fixes

* loading content from a more nested collection ([b332db4](https://github.com/subugoe/tido/commit/b332db40e3a860ca2234d6e8ad50cd7f21dfbf16))
* prevent app crashing when clicking on annotations sidebar toggle when no annotations could be loaded ([c9a7bcd](https://github.com/subugoe/tido/commit/c9a7bcd7f26996b658f6f76dd1e5f56d98e6ae88))
* show Panel Mode Selection Modal if necessary ([94746d5](https://github.com/subugoe/tido/commit/94746d5f6ef0fc09cb1d6e3878129b4c917c5076))
* update panel config in update panel ([c6d7820](https://github.com/subugoe/tido/commit/c6d7820ec7cdaa15816002148d7a7217628fa502))
* validate cross ref data ([8daeee5](https://github.com/subugoe/tido/commit/8daeee56824638ca9119ea1e524e68af93e1bd39))
* **witness:** check for witness value in witness chip ([464b9bf](https://github.com/subugoe/tido/commit/464b9bf4c9a92d1cd1c12d5b8faaded38a6ac9c0))

## [5.0.0-alpha.7](https://github.com/subugoe/tido/compare/v5.0.0-alpha.6...v5.0.0-alpha.7) (2025-09-15)


### Features

* add about modal in settings ([bd1de82](https://github.com/subugoe/tido/commit/bd1de827eea5bb2c8adb1fe321e05bb47dbb95ee))
* add cross references in TextView ([d796235](https://github.com/subugoe/tido/commit/d7962350fe07afd16b10960c6d6ad539079bf305))
* add namespaces to translations, use configured namespaces for different collection translations ([5616700](https://github.com/subugoe/tido/commit/56167002d59c68b37a70f8d81a478d60fc518426))
* add small delay when hovering an annotation before highlighting the text ([85436e7](https://github.com/subugoe/tido/commit/85436e765cdc4b8752287bcf3134afd42f26a134))
* add text sanitizing, show warning and error at text view ([beebd1c](https://github.com/subugoe/tido/commit/beebd1c26beeb2b3d9b9840a057e7e608b199037))
* add tree icons for collection, manifest and item nodes ([41608a9](https://github.com/subugoe/tido/commit/41608a955e06550c486d8bc5fe34fef3f3b48154))
* add type badges inside annotation items ([6ca1435](https://github.com/subugoe/tido/commit/6ca14358983179a062d5ca016f20fe64d0dee3a1))
* add variants display in annotation items, witness filter in sidebar header ([33bbdd9](https://github.com/subugoe/tido/commit/33bbdd9d6f8d5581e7a093e2a151fa0884e136b9))
* **cross ref:** always allow user to choose to navigate to target in the same panel or open a new panel ([cbda719](https://github.com/subugoe/tido/commit/cbda719382305de5b0b7aa7df6eba66316f7a1a4))
* move panel modes menu to the options dropdown in panel header ([8b899f7](https://github.com/subugoe/tido/commit/8b899f70090e4c1239ecdebf19f8ed5a8188fd13))
* resize panel titles based on panel width ([80f9848](https://github.com/subugoe/tido/commit/80f98487e3a6806ae3e4c0eae92ce0d2c1a24bd9))
* toggle annotations list and highlighting of text using annotations types filter ([e102b4a](https://github.com/subugoe/tido/commit/e102b4a5556f2e19c661d79855e26bfefe3643ca))


### Bug Fixes

* add key to list elements ([da65890](https://github.com/subugoe/tido/commit/da658907dffa60416674476d616aff2c282bc1cd))
* always load default translations (currently en and de) ([d33b054](https://github.com/subugoe/tido/commit/d33b05492f2882fbdca11e793f4d0f1aef9aa4ca))
* **Annotations:** add a slightly thicker outline for selected annotation ([96fe5e6](https://github.com/subugoe/tido/commit/96fe5e6efc3e393d635637564f8b9cb7da3223fa))
* **annotations:** handle empty target selector value ([01b9594](https://github.com/subugoe/tido/commit/01b95946185e763205b2ebb8c0f890efaced1984))
* **annotations:** hide nav buttons in annotation types by default ([026e0f4](https://github.com/subugoe/tido/commit/026e0f4a83e7570dfa6b4757ef7636518792559b))
* **dark mode:** show highlighted text clearly in dark mode ([d3e5dd2](https://github.com/subugoe/tido/commit/d3e5dd2267653dfcabfe8b95e38b95355e211c57))
* handle error of annotation collection content using Toaster ([379fcb7](https://github.com/subugoe/tido/commit/379fcb7a0022cb2d495db677471b1758e4542133))
* read and update annotations in PanelState after updating other panel states ([6ba1a00](https://github.com/subugoe/tido/commit/6ba1a00009fc957c0bb8eaa4f38fe66f0953af3b))
* remove immediate focus outline at dialog close buttons when showing ([874b8ff](https://github.com/subugoe/tido/commit/874b8ffc28c865aa161059fba034cae39de7940c))
* reset text warning on content update, don't overwrite initial panel config at navigation ([8f00dbc](https://github.com/subugoe/tido/commit/8f00dbccefa78c1ed3a87342e2885e8bad4067e1))
* show Metadata Value as parsed HTML Element ([e3ec83b](https://github.com/subugoe/tido/commit/e3ec83b3b19f9f94adedb79a2f1aa5f95155ea9c))
* show select panel mode dialog when creating a new panel from 'Add New Button' in header ([63819ab](https://github.com/subugoe/tido/commit/63819ab61cb0b574292679837abc6499e386b1e1))
* **Swap Mode:** restore swap mode feature ([3486a45](https://github.com/subugoe/tido/commit/3486a45a6c8a5ef4875d0dc37e17de3de204af3a))
* **Tree:** add an empty node when no items found ([a8fdc6e](https://github.com/subugoe/tido/commit/a8fdc6e425e5f4e6f667089bbc9a917bbbe8f7e7))
* use correctly deep merge for translations ([38939c6](https://github.com/subugoe/tido/commit/38939c6de9f121d8330cbcbc28b8cd2b0160d176))
* use Error Boundary for image renderer ([05abf33](https://github.com/subugoe/tido/commit/05abf33b7efcefe2dcd00de4a730143b89cc7fe0))


### Docs

* update contributors link in README ([0f656f5](https://github.com/subugoe/tido/commit/0f656f53f94849f33ab82db9117e11c5a11f0f9a))


### Refactoring

* improve the template of tree -  node children part of parent element ([b0c7c14](https://github.com/subugoe/tido/commit/b0c7c146fe505c296b354a97ccb25993090e642a))

## [5.0.0-alpha.6](https://github.com/subugoe/tido/compare/v5.0.0-alpha.4...v5.0.0-alpha.6) (2025-07-22)


### Features

* add annotation selection from text ([ae23947](https://github.com/subugoe/tido/commit/ae239472430c0b83b8913966e8a8244daf1b329c))
* add annotations hints bar ([e84b66b](https://github.com/subugoe/tido/commit/e84b66b026a5ea5f4da7b65aef96fb668c8b374d))
* add bidirectional hover highlighting for annotations and text targets ([17d7642](https://github.com/subugoe/tido/commit/17d7642a4a360f432fb433df2cc93a594873fa33))
* add first implementation of annotations sidebar ([2fc1647](https://github.com/subugoe/tido/commit/2fc1647d4c648cac474c97ebb6d93f55fa10a022))
* add smart display of views ([66188fd](https://github.com/subugoe/tido/commit/66188fd342196e8cacf329e797aef4ceed09b1f2))
* add TextOptions component to Panel and add toggling visiblity, fix annotation hints positions ([1b692a8](https://github.com/subugoe/tido/commit/1b692a815228ac33d28718defb10e5940c01f389))
* hide panel modes selections if only one mode to select, improve config validation ([c4f02a3](https://github.com/subugoe/tido/commit/c4f02a396b60f137ff829abf1a9ade4cfb0a807d))
* hide text options when there is only 1 content type ([61227f4](https://github.com/subugoe/tido/commit/61227f4548b10b0e9e06b8427ce36827f099b2e1))
* make clickable panel titles more recognizable, update neutral colors ([6793597](https://github.com/subugoe/tido/commit/67935976ce5fbebfdaafb31cd2a7f4416d0847bf))
* make view configurable ([1f329d6](https://github.com/subugoe/tido/commit/1f329d67f5cc0259faa1aebe9b06fc17c9bce748))
* move content types toggle visually inside the text view, use dropdown instead of tabs ([5f7e356](https://github.com/subugoe/tido/commit/5f7e356b37b76ea2dafa9cb20af0f181334fd3b7))
* open panel sidebar on target click in text ([9bb535f](https://github.com/subugoe/tido/commit/9bb535fac6a9258bf7ef92868d6f093e47a67994))
* remove headings in panel titles dropdowns, improve interactions ([f144132](https://github.com/subugoe/tido/commit/f144132461fad222b017f85dfc6fe7155d669ad7))
* set pixel values for panel widths, remove flexbox mechanism, control the display of components directly inside the panel when updating panel mode ([d3a4c3b](https://github.com/subugoe/tido/commit/d3a4c3b4371efcca1c76caca37f25cd24be227f4))
* use filtered annotations as part of panel context for central state ([ef656c3](https://github.com/subugoe/tido/commit/ef656c3c91f6b31f81e600a5bd2faf9b5a7852f4))


### Bug Fixes

* add chevron left in navigation button, fix some config validations ([fbaa157](https://github.com/subugoe/tido/commit/fbaa1571cac53f3b49bd7850981dc299813ab136))
* Improve Dialog component: add DialogPortal inside DialogContent (DC), DC takes a container and overlay prop ([819cff4](https://github.com/subugoe/tido/commit/819cff442a3f5608f0583eb88a5f8d25774d8fb2))
* set sidebar borders with own state variable ([260f1bf](https://github.com/subugoe/tido/commit/260f1bfe92a6cea864c8561070cb92189031dcd5))
* show select view dialog (svd) while opening a new panel from global tree, only when svd is enabled ([f03abdf](https://github.com/subugoe/tido/commit/f03abdf7db14031211bec69d08a18de3bd6c954c))


### Docs

* update README ([75ebc14](https://github.com/subugoe/tido/commit/75ebc14ecad0a9bbbf59ebbcd467a439d2168d98))


### Refactoring

* fix typing issues ([8b52177](https://github.com/subugoe/tido/commit/8b5217757a309fd33998807964c365ab5b33324d))
* minor config and design issue, add comments ([bfde5d0](https://github.com/subugoe/tido/commit/bfde5d08f598d64ecb1d1c43df0e6042a4818a44))
* rename "view" to "panel mode" and everything related to that ([1fe4d14](https://github.com/subugoe/tido/commit/1fe4d14c284157c4fd54bb62f0086ce6f39528c1))

## [5.0.0-alpha.5](https://github.com/subugoe/tido/compare/v5.0.0-alpha.4...v5.0.0-alpha.5) (2025-06-26)


### Features

* add smart display of views ([66188fd](https://github.com/subugoe/tido/commit/66188fd342196e8cacf329e797aef4ceed09b1f2))
* make view configurable ([1f329d6](https://github.com/subugoe/tido/commit/1f329d67f5cc0259faa1aebe9b06fc17c9bce748))


### Bug Fixes

* Improve Dialog component: add DialogPortal inside DialogContent (DC), DC takes a container and overlay prop ([819cff4](https://github.com/subugoe/tido/commit/819cff442a3f5608f0583eb88a5f8d25774d8fb2))
* show select view dialog (svd) while opening a new panel from global tree, only when svd is enabled ([f03abdf](https://github.com/subugoe/tido/commit/f03abdf7db14031211bec69d08a18de3bd6c954c))

## [5.0.0-alpha.4](https://github.com/subugoe/tido/compare/v5.0.0-alpha.3...v5.0.0-alpha.4) (2025-06-23)


### Features

* add loading spinner while image is loading ([00ae8ac](https://github.com/subugoe/tido/commit/00ae8accff09dbc62376d6638d3f60a7a8bc0c86))
* expand a single tree node initially ([77a23c4](https://github.com/subugoe/tido/commit/77a23c48ecf251e2c8be4e595e8703e42602bf43))
* implement local tree ([2a5416f](https://github.com/subugoe/tido/commit/2a5416f81f4568b69bd738152e5e2c3660637180))
* selecting an item makes Confirm button active ([f58ae3b](https://github.com/subugoe/tido/commit/f58ae3bfe5fafdc3d878e8b44c9911633713d554))


### Refactoring

* return node and not array from getExpandedNode ([ec1a496](https://github.com/subugoe/tido/commit/ec1a4962240334c6b33ee6776a337de214038e41))

## [5.0.0-alpha.3](https://github.com/subugoe/tido/compare/v5.0.0-alpha.2...v5.0.0-alpha.3) (2025-06-16)


### Bug Fixes

* rename css layers with .tido ([560aa53](https://github.com/subugoe/tido/commit/560aa5373d72fed10903ca14c9b03cfd6b0e367c))
* show the select view modal from 'add new collection' header button only when it is enabled ([b0c70a2](https://github.com/subugoe/tido/commit/b0c70a2f79b50775579baf1fd3a5491e042bb5cd))

## [5.0.0-alpha.2](https://github.com/subugoe/tido/compare/v5.0.0-alpha.1...v5.0.0-alpha.2) (2025-06-10)


### Features

* add easier navigation inside a panel through manifest and item modals ([#666](https://github.com/subugoe/tido/issues/666)) ([ef32111](https://github.com/subugoe/tido/commit/ef321111d465532145efe48bdcbb818f7b3ae081))
* add icon as preview in pip mode ([5821056](https://github.com/subugoe/tido/commit/5821056e6a9e28523cf69ddd015b2bbce9eebb9b))
* add text view selection when creating a new panel ([885d344](https://github.com/subugoe/tido/commit/885d3441a9702ad319b20226990e99bb5f07591e))
* add tooltips to buttons in panel header ([f02b691](https://github.com/subugoe/tido/commit/f02b691e32d3a4629dfbb2cef70086929b35868f))
* make panel placeholder configurable ([4a23820](https://github.com/subugoe/tido/commit/4a23820f6e09530aeecd351cdd0d1936123a8350))
* render panels from panel store instead of config store, avoid mutating panels config for updates and use panel store instead ([68d8357](https://github.com/subugoe/tido/commit/68d83578298d65811730a961f4e8502a3697adb0))
* update default panel width ([3338c03](https://github.com/subugoe/tido/commit/3338c038c488b0f19eec150abb94bdafae08f424))
* upgrade to React 19, add dark mode, refactor shadcn components to use CSS variables ([68d482e](https://github.com/subugoe/tido/commit/68d482e3e009d575371b599ccc78cb023802fa4b))
* upgrade to TailwindCSS 4 ([8f808cc](https://github.com/subugoe/tido/commit/8f808cca2d1ea3ccb170006c00eac4eddedc484f))


### Bug Fixes

* read view index from panelState while rendering Panel ([90fb4f7](https://github.com/subugoe/tido/commit/90fb4f77b220d9b9aaac10d69d19c306d747f32a))
* show the root nodes of tree with a valid api response ([2fd3c71](https://github.com/subugoe/tido/commit/2fd3c71bbd0d17834152bddc05610c9a618007c1))


### Refactoring

* remove prefixes for TailwindCSS classes ([0f67173](https://github.com/subugoe/tido/commit/0f67173bf3342d180725c06ac09babe196dde5e3))

## [5.0.0-alpha.1](https://github.com/subugoe/tido/compare/v5.0.0-alpha.0...v5.0.0-alpha.1) (2025-05-05)

## 5.0.0-alpha.0 (2025-05-05)


### ⚠ BREAKING CHANGES

* move to React

### Features

* add "theme" object to config with primaryColor as first theming option ([8c86f8a](https://github.com/subugoe/tido/commit/8c86f8a74c7b96116db997231bf3877f2c3db000))
* add allowNewCollections config option ([3aef570](https://github.com/subugoe/tido/commit/3aef57090f266c3f0b85e72eb7c646dcb5df9518))
* add chevron icons at tree ([883e522](https://github.com/subugoe/tido/commit/883e5223755242355a4d042edc0dda09c4987119))
* add collection title to panels, fix text view toggles ([1e93483](https://github.com/subugoe/tido/commit/1e93483d75bb5d3dd222460f3290ff8a63e450fa))
* add collections in collections ([#620](https://github.com/subugoe/tido/issues/620)) ([783c889](https://github.com/subugoe/tido/commit/783c889235f71c4edc08b980842997736179067b))
* add DataStore to keep collections, refactor panel rendering ([c5ec25b](https://github.com/subugoe/tido/commit/c5ec25b23e5fb6000140d6b8878c3e4c24778d05))
* add defaultView config option to set it for all panels globally ([c00fdbf](https://github.com/subugoe/tido/commit/c00fdbf4d49c614079da6ce166c845aa46748f4e))
* add navigation buttons in panel, refactor panel rendering ([bd11bf5](https://github.com/subugoe/tido/commit/bd11bf5cbddd26e63636cdfc9cf1e28eeb49f931))
* add pip mode in Panel ([#585](https://github.com/subugoe/tido/issues/585)) ([2469126](https://github.com/subugoe/tido/commit/2469126b9c42172551d0176b2f2d9b0fbd7fd333))
* add placeholder in ImageRenderer, update PanelBody design ([e9b3ed3](https://github.com/subugoe/tido/commit/e9b3ed3b3409503c311858345ad66f8a5076e041))
* add showNewCollectionButton config option ([0043913](https://github.com/subugoe/tido/commit/00439130e9b92be62952427dd4a07841e3c439f2))
* add support styling ([fb36908](https://github.com/subugoe/tido/commit/fb369081bd4391555595ad364ee18cb923199bb3))
* add switching among different views, use OpenSeaDragon with image action buttons, use Zustand for the PanelState and open a Popover on click([#543](https://github.com/subugoe/tido/issues/543)) ([1a0eb03](https://github.com/subugoe/tido/commit/1a0eb0363b613250ce0dd65c30f705cb83549474))
* add sync panel scrolling feature - example TextAPI data, target… ([#567](https://github.com/subugoe/tido/issues/567)) ([ec301ce](https://github.com/subugoe/tido/commit/ec301ce683ff90f64478b2fe0f9c3cd154192b2f))
* add translations in build time, we consider two default (en, de) translations files and the translations provided in TIDO config ([#611](https://github.com/subugoe/tido/issues/611)) ([2dea4ac](https://github.com/subugoe/tido/commit/2dea4ac97cccadaaf625f0f60d5712ff94719abb))
* add update/create a new panel through the Global Tree Modal and make the Tree Component generic ([68463b8](https://github.com/subugoe/tido/commit/68463b8f899c5cc25d9b3fca8420ae6ee54c90c8))
* add variable panel width setting, panels grow on first load, check if panels fit when adding new one ([836d998](https://github.com/subugoe/tido/commit/836d99864e36ed711f41b9a6dc45ab3654ad4a66))
* create panels dynamically by selecting from a generic tree component ([1fcd1f4](https://github.com/subugoe/tido/commit/1fcd1f484e142e2ac7c711b08ff2b760e613f210))
* display titles in panels ([013dc0a](https://github.com/subugoe/tido/commit/013dc0a15e43a57c41f814e7d137fc3617c60aca))
* implement remove panel from actions popover ([014d819](https://github.com/subugoe/tido/commit/014d819f98487cb9d2ed0d14606c005ea8d8308d))
* make panels resizable ([f6700b5](https://github.com/subugoe/tido/commit/f6700b5190322fc5f074e1a871bb19f513c78c0c))
* move to React ([6a90e42](https://github.com/subugoe/tido/commit/6a90e424374da31c8dc1878dc5ffda75299142c3))
* put empty panel element next to last panel with tree selection dialog to add a new panel ([aa00bb5](https://github.com/subugoe/tido/commit/aa00bb5d8d6c6a41887fb73e9cb58489c4156381))
* redesign "add new panel" feature, add dialogs for each option ([bf0fa3e](https://github.com/subugoe/tido/commit/bf0fa3ed2fd45703e8422f9f12c5452a011b3c5f))
* remove sync panels button ([65fa4f3](https://github.com/subugoe/tido/commit/65fa4f3e69fba73c34fef2c1d048fa6d67615cea))
* rename Tido prop from "customConfig" to "config" ([f8dc804](https://github.com/subugoe/tido/commit/f8dc8047c8472d7f6776f508a03fb7510b699921))
* show panels wrapper which contains text and switch between different types of text content ([#533](https://github.com/subugoe/tido/issues/533)) ([f00feee](https://github.com/subugoe/tido/commit/f00feeea0b50c92286474607de10533406518e86))
* update panel content loading, detect more MIME types ([c595ccd](https://github.com/subugoe/tido/commit/c595ccd540fa944ef0b1df2e8254f19cf3a7d56c))
* use default config to merge with custom config ([35e8e84](https://github.com/subugoe/tido/commit/35e8e84c2cd8abea3b96170baf799fbc5bddf8f4))
* use Lucide icons ([f8ea0d3](https://github.com/subugoe/tido/commit/f8ea0d3ca1063a0d51f982a4d7f72e917de43adb))


### Bug Fixes

* close the modal in global tree on click outside ([a747554](https://github.com/subugoe/tido/commit/a747554f56e7833cfe245b44228d5fc8c804e16e))
* closing remove panel popover ([a0145cd](https://github.com/subugoe/tido/commit/a0145cd8b993a3746221702f5c76f8f60d3ab3b9))
* image renderer resizing, image error states ([01ce9f8](https://github.com/subugoe/tido/commit/01ce9f86fcf345b1050926eb9e68674298b69480))
* improve the design of metadata heading on hover ([7511b7c](https://github.com/subugoe/tido/commit/7511b7ceee49cd1de69edb281302e7645467ecb8))
* panel wrapper overflow at opened global tree ([d170578](https://github.com/subugoe/tido/commit/d17057813a903a0d60cd4dee2dcbbcd25f25ce7e))
* replace id with html element in OpenSeaDragon instantiation ([2ecfff3](https://github.com/subugoe/tido/commit/2ecfff3da5f558013232a09e1cd9d7d0ee91d086))
* reset the selectedNodeId to empty when new panel is created ([18ee3eb](https://github.com/subugoe/tido/commit/18ee3ebbecbd85a3d527fd54a9f20c5cefb1cef1))
* set a max height for local tree modal and add a scroll bar when this height is reached ([7aaf764](https://github.com/subugoe/tido/commit/7aaf764eda56590df5a18a59807079377fc264b5))
* set bg color of tree item to primary onclick ([4cdd5d5](https://github.com/subugoe/tido/commit/4cdd5d5cd1fabacc48a67cfcd91f8182eb57c385))
* transition global tree when hiding/showing it ([31e8c35](https://github.com/subugoe/tido/commit/31e8c35431fc5fba2560bd2aed203f2166cd5a04))
* update global tree transition ([b2745c5](https://github.com/subugoe/tido/commit/b2745c5d44d49b978cc00c9e2af870ce5696772c))
* use .tido instead of container selector for theming styles ([c93fa87](https://github.com/subugoe/tido/commit/c93fa87d7492892ed3893f3bf9262160dc93b01a))
* use "collection" instead of "entrypoint" in config, fix several panel rendering issues ([2829c07](https://github.com/subugoe/tido/commit/2829c074720f5449bc779a7ef9de6be3e045cc7e))
* use collection instead of entrypoint and push the text of the tree item more to the right ([#599](https://github.com/subugoe/tido/issues/599)) ([43b087a](https://github.com/subugoe/tido/commit/43b087ac1e0b36b9a8aed640f1c830dfb6e716b2))


### Refactoring

* build Tido as React component lib bundle, as well as standalone bundle ([b2f3b0c](https://github.com/subugoe/tido/commit/b2f3b0c4208a10ec3f566952f207f5b354676944))
* move theme styles to App component, rename Config interface to AppConfig, resolve typing issue with customConfig ([6484d3d](https://github.com/subugoe/tido/commit/6484d3de396d1681a4cab08b02f0d2cb1c4f85f7))
* rename stores ([6da919d](https://github.com/subugoe/tido/commit/6da919dc0ec33bd75c49a0e1deb50008c7b72aac))
* rename to showAddNewPanelButton ([e3312bf](https://github.com/subugoe/tido/commit/e3312bf49a84ef8eeebcb343cc4c3673ddf44489))
* use a map object instead of array for collections in store ([39165cb](https://github.com/subugoe/tido/commit/39165cbaf87a08c922d92d0d284a5e6ed70f843d))
* use config store instead of context ([69f2975](https://github.com/subugoe/tido/commit/69f2975bb70c311a5ecf279e0c889360981adbad))
* use updatePanelState in text  views toggle ([0cf89cd](https://github.com/subugoe/tido/commit/0cf89cd86a76e5588e2d7370a54e4b521bd61a09))

## For older versions of TIDO, please continue with the old [CHANGELOG](https://github.com/subugoe/tido/blob/main/CHANGELOG.md).
