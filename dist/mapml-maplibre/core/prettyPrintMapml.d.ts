/**
 * Pretty-print a MapML DOM subtree as an indented string.
 *
 * Used by {@link MapmlViewer.viewSource} so the window opened by the
 * `View Source` context-menu item shows a readable, indented rendering
 * of the viewer's markup rather than a single long line of `outerHTML`.
 *
 * Design goals — MapML.js's `viewSource()` (see
 * `../MapML.js/src/mapml-viewer.js#viewSource`) simply blobs
 * `this.outerHTML` verbatim, so what this module produces is a
 * MapML-MapLibre extension, not a spec requirement. To keep the
 * output content-equivalent to `outerHTML`:
 *
 *  - Attributes are copied exactly as-is (values are HTML-escaped for
 *    display, but never reordered or renamed).
 *  - Element and attribute names are preserved verbatim from the DOM
 *    (which lowercases HTML element names on parse — same as
 *    `outerHTML`).
 *  - Void-element rendering follows the HTML serialisation model:
 *    known void elements (e.g. `<img>`, `<br>`, `<map-input>`) emit
 *    without a closing tag; everything else emits an opening and
 *    matching closing tag even when empty.
 *  - Text nodes containing only whitespace are dropped (they're
 *    formatting artefacts of the original document and would
 *    otherwise fight the new indentation). Non-whitespace text is
 *    trimmed and inlined on the same line as its parent when the
 *    element has no element children.
 *  - Elements with mixed content (both element children and non-
 *    whitespace text) fall back to the raw `outerHTML` — MapML
 *    doesn't normally produce this shape, but if authors nest
 *    prose we don't want to accidentally reflow it.
 *  - Comments are preserved and indented like elements.
 *
 * The output is not round-trip-guaranteed to reproduce the same DOM
 * (whitespace normalisation is inherently lossy); it is byte-equivalent
 * to `outerHTML` when re-parsed and re-serialised through the browser.
 */
/**
 * Pretty-print `root` and every descendant.
 *
 * @param root  The element to serialise. Its own tags are included.
 * @param indent  Indent string per level. Defaults to two spaces.
 */
export declare function prettyPrintMapml(root: Element, indent?: string): string;
//# sourceMappingURL=prettyPrintMapml.d.ts.map