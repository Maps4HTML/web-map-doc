/**
 * The markup the layer context menu's Copy Layer / Copy Sub-layer put on
 * the clipboard: the element's outer HTML with its own `src` (a remote
 * `<map-layer>`) and every `<map-link>`'s `href` or `tref` made absolute,
 * so the copy still works when pasted into another page. Ports MapML.js's
 * `getOuterHTML` (`src/layer.js`, `src/map-extent.js`), including its
 * `decodeURI`, which keeps a `tref`'s `{var}` placeholders readable after
 * URL resolution.
 */
export declare function resolvedOuterHTML(el: Element, base: string): string;
//# sourceMappingURL=outerHTML.d.ts.map