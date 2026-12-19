/**
 * Shadow-DOM-aware traversal helpers.
 *
 * MapML `<map-layer>` grafts a remote MapML document into its own
 * shadow root when `src` is set (see MapML.js `src/layer.js`
 * `copyRemoteContentToShadowRoot`). Remote-hosted `<map-extent>`,
 * `<map-link>`, `<map-feature>`, `<map-meta>` etc. therefore need to
 * be able to reach *up* past the shadow boundary to their owning
 * `<map-layer>` — and consumers (attribution, layer control, viewer
 * validation) need to walk *down* into the shadow to find them.
 *
 * `Element.closest()` deliberately does **not** cross shadow
 * boundaries, so we can't use it for the up-walk. These helpers
 * step through `ShadowRoot.host` when they hit one.
 *
 * The port doesn't attach a shadow root on `<map-layer>` yet
 * (Slice B lands that with `src` fetching), so for now these helpers
 * degrade to the same behaviour as `closest()` / `element.children`.
 * They exist so the many child-walking / parent-walking sites can be
 * refactored once, ahead of the fetch work, without a behaviour
 * change.
 */
/**
 * Return the parent element of `node`, crossing shadow-root
 * boundaries by using `ShadowRoot.host`. Returns `null` when the walk
 * reaches the top-level document without finding an ancestor Element.
 */
export declare function shadowCrossingParentElement(node: Node): Element | null;
/**
 * Like `Element.closest()` but crosses shadow-root boundaries. Walks
 * up from `start` (inclusive) until a matching ancestor is found or
 * the document root is reached.
 */
export declare function shadowCrossingClosest<T extends Element>(start: Element, predicate: (el: Element) => el is T): T | null;
/**
 * Tag-based shadow-crossing ancestor lookup. Used by `connectedCallback`
 * cache-at-connect sites where the target element (viewer / layer /
 * extent) may not have upgraded yet — `instanceof` would return false
 * for a not-yet-upgraded custom element, but its `tagName` is
 * dependable. Tag comparison is case-insensitive per DOM conventions
 * (custom-element names are always lowercase, but the host document's
 * `tagName` may report upper for HTML-namespaced parsing).
 */
export declare function shadowCrossingClosestByTag(start: Element, tagName: string): Element | null;
/**
 * Selector matching either viewer host element: the autonomous
 * `<mapml-viewer>` or the customized built-in `<map is="web-map">`.
 *
 * MapML ships two viewer elements (MapML.js `src/mapml-viewer.js` +
 * `src/web-map.js`); they share one implementation here via
 * `MapmlViewerMixin`. Every site that resolves a child's owning viewer
 * must match *both*, so the selector lives in one place. Attribute
 * matching (rather than `instanceof`) keeps it dependable before the
 * custom element upgrades.
 */
export declare const VIEWER_SELECTOR = "mapml-viewer,map[is=\"web-map\"]";
/**
 * Like {@link shadowCrossingClosestByTag} but matches a CSS selector,
 * so a single walk can accept more than one host element name. Used
 * with {@link VIEWER_SELECTOR} by every "find my viewer" site.
 */
export declare function shadowCrossingClosestBySelector(start: Element, selector: string): Element | null;
/**
 * Sort comparator for shadow-including tree order: a node's position
 * when the document is walked depth-first, entering each shadow root
 * right after its host and before the host's own children.
 * `compareDocumentPosition` can't do this: nodes in different shadow
 * trees are merely "disconnected" to it. Used to put a layer's style
 * sources, some grafted into shadow roots, in cascade order.
 */
export declare function compareShadowIncludingTreeOrder(a: Node, b: Node): number;
/**
 * A `<map is="web-map">` that never became one, as in a browser without
 * customized built-ins (WebKit): a plain `<map>`, whose `<img usemap>`
 * image map is the page's content. Or a `<mapml-viewer>` in a `<map>`
 * that did become one: that map's JavaScript fallback, for browsers where
 * it doesn't. The MapML elements in either have no viewer and leave it
 * alone. Ported from MapML.js `Util.isFallbackMap`.
 */
export declare function isFallbackMap(el: Element | null): boolean;
/**
 * Styles for MapML elements that are never drawn as page content,
 * wherever they are: the `<map-caption>` of a `<map>` that didn't become
 * a viewer, for one, while the `<mapml-viewer>` in it draws the map. Once
 * per document or shadow root, as document styles don't reach into
 * shadow roots. Ported from MapML.js `Util.installMapmlDefaultStyle`.
 */
export declare function installMapmlDefaultStyle(el: Element): void;
/**
 * Resolve the owning viewer of `start`, crossing shadow boundaries;
 * null in a {@link isFallbackMap fallback map}.
 */
export declare function shadowCrossingClosestViewer(start: Element): Element | null;
/**
 * The MapML content root for an element that can carry children in
 * either its light DOM or its shadow DOM. `<map-layer>` returns its
 * shadow root once one is attached (from Slice B onwards); every
 * other element (and `<map-layer>` before its `src` is fetched)
 * returns `this` — the element itself — so consumers can walk
 * `.children` / `querySelector` uniformly regardless of where the
 * MapML content actually lives.
 *
 * The return type is `HTMLElement | ShadowRoot` because both expose
 * the read-only `children`, `querySelector`, and `querySelectorAll`
 * members the callers use. TypeScript's structural typing keeps the
 * ergonomics identical to a plain `HTMLElement` return.
 */
export type ContentRoot = HTMLElement | ShadowRoot;
/**
 * Resolve the content root of a host element: its shadow root if
 * one is attached (Slice B: remote-content `<map-layer src="…">`),
 * otherwise the element itself. Callers can then use
 * `root.children` / `root.querySelector(...)` uniformly.
 */
export declare function contentRootOf(host: HTMLElement): ContentRoot;
/**
 * First *direct-child* `<map-meta>` of `root` whose `name` attribute
 * matches (case-insensitively), or `null`.
 *
 * Always use this instead of `root.querySelector(':scope > map-meta…')`:
 * `:scope` never matches on a `ShadowRoot` (it isn't an element), so
 * the selector form silently finds nothing for a remote-content
 * `<map-layer src="…">` whose `<map-head>` metas are grafted into its
 * shadow root. Iterating `.children` behaves identically on an
 * `Element` and a `ShadowRoot`.
 */
export declare function directChildMeta(root: ContentRoot, name: string): Element | null;
/**
 * Walk up from `start`, crossing shadow-root boundaries, looking at
 * each ancestor container's *direct* children for a `<map-meta>`
 * whose `name` attribute matches `name` (case-insensitive). Returns
 * the first hit, or `null` when the walk reaches the document
 * without finding one.
 *
 * Used by `<map-feature>` to resolve inherited defaults (`cs`,
 * `zoom`, `extent`, `projection`) — MapML's inheritance model puts
 * these in `<map-head>` `<map-meta>` on the enclosing container, and
 * "closest wins" semantics require walking from the feature outward
 * rather than only checking one specific ancestor. In particular,
 * grafted `<map-feature>`s inside `<map-link
 * rel="features">.shadowRoot` need to see the fragment's
 * `<map-head>` `<map-meta>` (also grafted there) *before* the outer
 * `<map-layer>`'s.
 */
export declare function findAncestorMeta(start: Element, name: string): Element | null;
//# sourceMappingURL=shadow.d.ts.map