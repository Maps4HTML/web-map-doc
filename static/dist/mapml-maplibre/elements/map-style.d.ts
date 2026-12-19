/**
 * `<map-style>` — author-authored CSS-flavoured styling for
 * `<map-feature>` children of the enclosing `<map-layer>` (also under
 * `<map-extent>` and `<map-link rel="features">`).
 *
 * ## Two audiences, one element
 *
 * MapML.js's `<map-style>` element straddles two rendering
 * pipelines because Leaflet renders every `<map-feature>` as an SVG
 * element in the viewer shadow root, so the browser's CSS engine
 * applies author rules to both features and DOM chrome (popups,
 * controls) with zero extra plumbing.
 *
 * MapLibre draws every feature onto a WebGL `<canvas>`, so plain CSS
 * has no path to reach a feature. This element bridges the gap:
 *
 * 1. **Feature paint (Track B).** The CSS text is compiled via
 *    {@link compileMapStyle} into a normalised rule set, then
 *    translated by {@link compilePaintOverrides} into MapLibre
 *    `["case", …]` paint expressions keyed off each feature's
 *    `properties.classNames` array (baked at feature-emit time in
 *    {@link ../elements/map-feature.MapFeature.toGeoJsonFeatures}).
 *    The enclosing `<map-layer>` aggregates every `<map-style>` in
 *    its subtree (this element registers via
 *    {@link MapLayer.notifyStylesChanged}) and pushes the compiled
 *    bundle to the renderer via
 *    {@link ../renderer/MapRenderer.setFeatureStyle}. The rule
 *    surface is SVG-flavoured (`fill`, `stroke`, `stroke-width`,
 *    `fill-opacity`, `stroke-dasharray`, `r`, `color`) to match
 *    Leaflet / MapML.js author habit; see
 *    {@link ../core/paintExpressions.paintValuesFor} for the property
 *    map.
 *
 * 2. **DOM styling (Track A).** The same CSS text is mirrored into a
 *    `<style>` element appended to the viewer's shadow root, so
 *    popup content (`<map-properties>` HTML), custom controls, and
 *    other shadow-root DOM see the author's rules unmodified. This
 *    handles anything the feature-paint compiler can't (font sizes,
 *    text colour, custom HTML classes inside popup bodies).
 *
 * ## Selector scope (v1)
 *
 * Class selectors only (`.foo`, `.foo.bar`). Anything else logs a
 * warning and is skipped — see {@link compileMapStyle}. Track B does
 * *not* enforce scoping beyond the class attribute: a `<map-style>`
 * with `.foo { fill: red }` under `<map-layer id="A">` paints every
 * feature with `class="foo"` in that layer, regardless of which
 * `<map-extent>` or `<map-link rel="features">` subtree the feature
 * came from. Extent-scoped feature sources may narrow this later; the
 * v1 aggregation model puts all features under one MapLibre source
 * per layer, so per-source scoping *is* per-layer scoping.
 *
 * ## Media queries
 *
 * The `media` attribute gates whether this style contributes to the
 * layer's paint + shadow-root DOM. When the query doesn't match, the
 * mirrored `<style>` is removed and the aggregator filters this
 * contributor out (via {@link MapStyle.isActive}); when it matches,
 * both come back. Ports MapML.js's `_registerMediaQuery` from
 * `../MapML.js/src/map-style.js`. See
 * [src/elements/matchMedia.ts](./matchMedia.ts) for the map-flavoured
 * feature set that queries can reference.
 *
 * ## Lifecycle
 *
 * - `connectedCallback` walks up to the enclosing `<map-layer>` via
 *   {@link shadowCrossingClosestByTag}, adds itself to that layer's
 *   style registry, and schedules a rebuild. Also creates the
 *   mirrored `<style>` in the viewer shadow root (Track A).
 * - `disconnectedCallback` unregisters, tears down the mirrored
 *   `<style>`, and schedules a final rebuild so the layer drops the
 *   contribution from its aggregated ruleset.
 * - A `MutationObserver` on the element's own subtree
 *   (`characterData` + `childList` + `subtree`) treats textContent
 *   edits as a compile-then-rebuild. Matches MapML.js's
 *   `MutationObserver` in `src/map-style.js`.
 */
export declare class MapStyle extends HTMLElement {
    #private;
    static readonly observedAttributes: readonly ["media"];
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
    /**
     * The CSS text authors wrote inside the `<map-style>` tags. Used
     * by the enclosing `<map-layer>` when it aggregates rules across
     * every registered style. Kept as a plain getter (not cached) so
     * mutation observers don't have to invalidate.
     */
    get cssText(): string;
    /**
     * The current `media` attribute value, or empty string when absent.
     * Non-empty values are compiled by
     * {@link MapmlViewer.matchMedia} into a live matcher that gates
     * whether this style contributes to the layer's paint. Matches
     * MapML.js's `<map-style>.media` in `src/map-style.js`.
     *
     * Property writes reflect to the attribute so
     * `style.media = '(map-zoom: 13)'` behaves the same as
     * `style.setAttribute('media', '(map-zoom: 13)')`. Setting to the
     * empty string / null / undefined removes the attribute (matches
     * `<map-link>.media`; MapML.js writes the empty string as-is, but
     * either shape triggers the "empty media matches" branch).
     */
    get media(): string;
    set media(value: string);
    /**
     * Whether this style is currently "live" (contributing to the
     * layer's paint). Tracks the current `media` query verdict:
     * `true` when the attribute is absent or matching, `false` while
     * a non-matching query is installed. The layer's aggregator
     * filters inactive contributors uniformly (same predicate used by
     * `<map-link rel="stylesheet">`).
     */
    get isActive(): boolean;
}
//# sourceMappingURL=map-style.d.ts.map