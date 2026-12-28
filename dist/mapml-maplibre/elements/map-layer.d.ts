import { type MapmlExtent, type PcrsBounds } from '../core/crs';
import { type ExtentMeta, type ZoomMeta } from '../core/mapMeta';
import { type Mapml2GeojsonFeatureCollection, type Mapml2GeojsonOptions } from '../core/mapml2geojson';
import { type ContentRoot } from '../core/shadow';
import { MapFeature } from './map-feature';
import type { MapTile, MapTileRunOwner } from './map-tile';
import type { MapmlViewer } from './mapml-viewer';
import type { Locale } from '../i18n/locale';
import { type CompiledRule } from '../core/mapStyleCompiler';
import { MapmlLayerGroup } from '../core/mapml/MapmlLayerGroup';
/**
 * Contract satisfied by every element that contributes CSS text to
 * a `<map-layer>`'s aggregated style: `<map-style>` (the element
 * itself) and `<map-link rel="stylesheet">` (an object standing in
 * for it, whose `node` is the link).
 */
export interface StyleContributor {
    readonly cssText: string;
    readonly isActive: boolean;
    /**
     * The element whose place in the document places the contribution
     * in the cascade, when the contributor isn't that element itself.
     */
    readonly node?: Node;
}
/**
 * Extent surface for `<map-layer>` \u2014 the same multi-CRS envelope
 * MapML.js exposes on `<map-layer>.extent`. See {@link MapmlExtent} in
 * `src/core/crs.ts` for the field layout. Kept as a re-export under
 * the historical `LayerExtent` name for backward compatibility with
 * existing callers.
 */
export type LayerExtent = MapmlExtent;
/**
 * `<map-layer>` — author-visible toggleable layer in the map.
 *
 * Acts as a logical grouping for `<map-extent>` children (and, later,
 * `<map-style>`, `<map-meta>`, …). Visibility of any renderer layers
 * registered by descendant `<map-link>` elements follows
 * `checked && !hidden` on this element ANDed with the same on the
 * owning `<map-extent>`.
 *
 * The `<mapml-viewer controls>` LayerControl reads the `label` attribute
 * and the `checked` state, and toggles `checked` when the user clicks.
 */
export declare class MapLayer extends HTMLElement implements MapTileRunOwner {
    #private;
    static readonly observedAttributes: readonly ["checked", "label", "hidden", "opacity", "disabled", "src", "media"];
    get viewer(): MapmlViewer | null;
    /**
     * The DOM subtree hosting this layer's MapML children.
     *
     *   * When the layer carries a `src` attribute (remote-content
     *     mode), returns the shadow root — which is where a fetched
     *     MapML doc's `<map-head>` / `<map-body>` children are
     *     grafted (see {@link src}). The shadow root is attached
     *     lazily on the first fetch (see {@link #ensureShadowRoot});
     *     during the pre-fetch window this getter returns the
     *     element itself (which has no children yet).
     *   * Otherwise returns the element itself — the light-DOM case
     *     used by inline authoring.
     *
     * Matches MapML.js's `this.src ? this.shadowRoot : this` idiom in
     * `src/layer.js`. All child-walking code paths (extent iteration,
     * own-`<map-meta>` lookup, layer-scoped `<map-link>` traversal,
     * license attribution extraction, …) go through this getter so
     * remote and inline content behave identically.
     */
    get contentRoot(): ContentRoot;
    /**
     * `src` URL of the remote MapML document, or `null` when the layer
     * carries inline `<map-extent>` / `<map-feature>` children.
     *
     * Setting `src` clears any grafted content, then fetches the given
     * URL with `Accept: text/mapml`, parses the response as XML, and
     * adopts every direct child of `<map-head>` / `<map-body>` into the
     * layer's shadow root. Errors (non-2xx, network, parse, missing
     * `<mapml->` root) suppress the graft and dispatch an `error` event
     * on the layer; other layers keep rendering.
     *
     * Setting `src` to `null` removes the attribute and tears down any
     * previously grafted content.
     */
    get src(): string | null;
    set src(value: string | null);
    /**
     * Read-only reflection: `true` when the last remote fetch failed.
     * Cleared to `false` on the next successful load. Test-only surface.
     */
    get fetchError(): boolean;
    get checked(): boolean;
    set checked(value: boolean);
    /**
     * Read-only reflection of the `disabled` attribute. Set only by
     * {@link MapLayer.validateDisabled}; author writes get overwritten
     * on the next validation pass. Matches MapML.js's
     * `map-layer.disabled` semantics: `true` when every non-hidden
     * `<map-extent>` child is disabled (and the layer has at least one
     * such extent).
     */
    get disabled(): boolean;
    /**
     * The current `media` attribute value, or empty string when absent.
     * When non-empty, the layer is gated by a {@link MediaQueryList}
     * the viewer builds via {@link MapmlViewer.matchMedia}: whenever
     * the query does not match, the layer is REALLY disabled — the
     * `disabled` attribute is set (as a state marker), the layer is
     * removed from the layer control (via
     * `viewer.unregisterLayer`), and its group is detached from
     * `renderer.root` (so nothing paints). `src=` fetches are aborted
     * via the standard `#remoteLoadToken` bump. Mirrors MapML.js's
     * `<map-layer>._registerMediaQuery` / `_onRemove` / `_onAdd`.
     *
     * Setting the empty string / null / undefined removes the
     * attribute — matches the setter used by `<map-link>` and
     * `<map-style>`.
     */
    get media(): string;
    set media(value: string);
    /**
     * The language of the document at `src`, as `<track srclang>`: of
     * the viewer's layers in different languages, only those in the one
     * that suits the map's are used ({@link isLayerLanguageExcluded}).
     * Reflects the attribute, `''` without it. MapML.js layer.js.
     */
    get srclang(): string;
    set srclang(value: string);
    get label(): string;
    /**
     * Ports MapML.js's `set label(val)` (`src/layer.js`): reflects to the
     * `label` attribute, which names the layer unless a `<map-title>`
     * does (see the getter). Empty values are ignored, as upstream.
     */
    set label(val: string);
    /**
     * Absolute URL of a legend document advertised by a `<map-link
     * rel="legend">` inside this layer's {@link contentRoot}, or
     * `null` when none is present (or the declared href fails
     * sanitization).
     *
     * Mirrors MapML.js's `parseLicenseAndLegend()` in
     * `src/mapml/layers/MapLayer.js`: pick the first
     * `<map-link rel="legend">` under the layer, take its `href`
     * attribute, and expose it as the destination for the
     * layer-control row's title anchor
     * (see {@link getLayerControlHTML}). The link may be authored
     * inline as a direct child of `<map-layer>` (light-DOM) or
     * grafted into the layer's shadow root from a fetched MapML
     * doc's `<map-head>` (remote mode) — {@link contentRoot} unifies
     * both cases.
     *
     * Base-URL resolution matches `<map-link>#getBaseUrl`: when the
     * layer is in remote mode (`src` attribute present) relative
     * hrefs resolve against the fetched doc's URL; otherwise against
     * the host page's `baseURI`. Only `http:` / `https:` (or
     * relatives that resolve to one of those) survive
     * sanitization — `javascript:`, `data:`, `blob:`, `file:` and
     * any other scheme are rejected at parse time so the layer-
     * control row cannot become a script injection vector.
     */
    get legendUrl(): string | null;
    /**
     * Parsed `<map-meta name="extent">` content as PCRS bounds (already
     * reprojected from whichever CS the author used) plus an optional
     * pinned zoom, or `null` when no such direct-child meta exists.
     *
     * Looks only at *direct-child* `<map-meta>` of this layer, never the
     * viewer's nor a `<map-extent>`'s. Reprojection uses the viewer's
     * projection when the layer is attached; before connect (or when a
     * projection isn't yet resolvable) the parser is called with a
     * safe `OSMTILE` default.
     */
    get extentMeta(): ExtentMeta | null;
    /**
     * Parsed `<map-meta name="zoom">` content (`{ min, max }`), or `null`
     * when absent / malformed. Used by descendant `<map-link rel="tile">`
     * to constrain the renderer source's `minzoom` / `maxzoom`.
     */
    get zoomMeta(): ZoomMeta | null;
    /**
     * The multi-CRS extent envelope for this layer (matches MapML.js's
     * `<map-layer>.extent`).
     *
     * Derivation:
     *   - **bounds**: seeded from this layer's own
     *     `<map-meta name="extent">` (decoded in whichever CS the
     *     author wrote), then extended with each child `<map-extent>`'s
     *     PCRS bounds and each direct-child `<map-feature>`'s PCRS
     *     bbox. When nothing contributes at all, the whole projection
     *     extent is used \u2014 matching MapML.js's `_calculateBounds`,
     *     which starts from `Util.getBoundsFromMeta(...)` and calls
     *     `bnds.extend(...)` for each `<map-extent>` and each
     *     `MapFeatureLayer`.
     *   - **zoom**: seeded from own `<map-meta name="zoom">`, then
     *     extended by each `<map-extent>`'s zoom range, each own
     *     `<map-feature>`'s `min`/`max` and each `<map-tile>`'s zoom, with
     *     the native zooms (`minNativeZoom` / `maxNativeZoom`) alongside.
     *     A bound nothing sets is `0` / the projection's maximum zoom, and
     *     a native zoom nothing sets equals the bound.
     *
     * Returns `null` only when the layer isn't yet attached to a viewer
     * (mirrors MapML.js's `<map-layer>.extent` return of `null` when
     * `this._layer` is unset).
     */
    get extent(): LayerExtent | null;
    get opacity(): number;
    /**
     * Reflect the numeric opacity back to the `opacity` attribute so
     * `element.opacity = 0.5` and `element.setAttribute('opacity', '0.5')`
     * both round-trip through the same code path. Out-of-range values are
     * ignored to match MapML.js's setter contract.
     */
    set opacity(value: number);
    /**
     * Set opacity (0..1) for every renderer layer registered under this
     * `<map-layer>`. Under the tree-native cascade, extent groups are
     * children of this layer's group, so a single `#group.setOpacity`
     * multiplies through each extent's own opacity (and each extent's
     * own leaves) — matching MapML.js Leaflet's DOM-CSS opacity
     * nesting behaviour (layer=0.5, extent=0.5 → 0.25 effective).
     */
    setOpacity(value: number): void;
    /**
     * Public getter for this layer's internal {@link MapmlLayerGroup}.
     * Exposed so `MapmlViewer.applyLayerReorder` can restack renderer
     * layers by reordering group children, and `MapExtent` can attach
     * its own group under this one. Return type is widened to the
     * subclass so callers who need the MapML-shape `setChecked` /
     * `setDisabled` / `setHidden` axes can reach them without a
     * downcast. Prefer this over the transitional `renderedLayerIds()`
     * iterator for new code.
     */
    get group(): MapmlLayerGroup;
    /**
     * Register a `<map-link>` child that lives directly under this
     * `<map-layer>` (no `<map-extent>` ancestor — rare / legacy path).
     * Looks up the handle stored by the renderer's id-keyed adapter
     * and adds it to {@link #group}. `<map-extent>` also calls this
     * for legacy compatibility, but its own extent-scoped group is
     * the primary storage for extent-scoped links; see Stage 8.
     */
    registerChildLayer(id: string): void;
    unregisterChildLayer(id: string): void;
    /**
     * Register a `<map-feature>` child so its geometry contributes to
     * this layer's aggregated GeoJSON source. Called by
     * `<map-feature>.connectedCallback`. Schedules a rebuild via
     * {@link notifyFeaturesChanged}.
     */
    registerFeature(feature: MapFeature): void;
    /**
     * Unregister a `<map-feature>` child. Called by
     * `<map-feature>.disconnectedCallback`. When the last feature leaves
     * the layer, the composite MapLibre feature layer is torn down.
     */
    unregisterFeature(feature: MapFeature): void;
    /**
     * Regroup this layer's runs of `<map-feature>`s and `<map-tile>`s,
     * after content that splits or joins them (a `<map-extent>`) connected
     * or disconnected. Called by `<map-extent>`.
     */
    notifyContentChanged(): void;
    /**
     * {@link MapTileRunOwner} — a `<map-tile>` child (inline, or grafted
     * from this layer's `src` document) registers on connect. MapML.js
     * renders these with its `MapTileLayer`.
     */
    registerMapTile(tile: MapTile): void;
    /** {@link MapTileRunOwner} — a `<map-tile>` child unregisters on disconnect. */
    unregisterMapTile(tile: MapTile): void;
    /**
     * {@link MapTileRunOwner} — coalesced rebuild trigger, so a parse's
     * worth of `<map-tile>` connects folds into one source upload.
     */
    notifyMapTilesChanged(): void;
    /**
     * Register a `<map-style>` (or other {@link StyleContributor})
     * whose rules should feed this layer's aggregated paint. Called
     * from the contributor's `connectedCallback`. Schedules a
     * paint-only rebuild via {@link notifyStylesChanged}.
     */
    registerStyle(style: StyleContributor): void;
    /**
     * Unregister a style contributor. Called from the contributor's
     * `disconnectedCallback`. Schedules a paint-only rebuild so the
     * layer drops the contribution.
     */
    unregisterStyle(style: StyleContributor): void;
    /**
     * Coalesced style-rebuild trigger. Any `<map-style>` register /
     * unregister / textContent-mutation calls this; multiple calls in
     * the same synchronous block fold into one paint-property push on
     * the next microtask. Matches the shape of
     * {@link notifyFeaturesChanged}.
     */
    notifyStylesChanged(): void;
    /**
     * Compile this layer's active style contributors, in cascade order,
     * into the rules `#rebuildStyles` turns into paint overrides for the
     * layer's aggregated feature source.
     *
     * Exposed for `<map-link rel="tile" type="text/mapml">`, whose
     * harvested `<map-feature>`s render on a *link-owned* GeoJSON source
     * (not the layer's aggregated source) yet must paint identically:
     * the link re-reads this on each tile flush so late-loading
     * `<map-style>` blocks are picked up without a subscription, and
     * follows it with the rules of the tiles' own styles.
     *
     * @internal
     */
    featureStyleRules({ warn }?: {
        warn?: boolean | undefined;
    }): CompiledRule[];
    /**
     * Coalesced rebuild trigger. Any feature register / unregister /
     * mutation calls this; multiple calls in the same synchronous block
     * (e.g. HTML-parser insertion of a `<map-layer>` with many
     * `<map-feature>` children) fold into one source upload on the next
     * microtask.
     */
    notifyFeaturesChanged(): void;
    /** True if the layer has at least one registered renderer leaf (anywhere in the tree). */
    get hasRenderableContent(): boolean;
    /**
     * Iterate every renderer layer id owned by this `<map-layer>`, in
     * DOM order. Under the tree-native cascade, `#group.leaves()`
     * recurses through extent sub-groups automatically, so a single
     * walk suffices. Consumed by {@link MapmlViewer.applyLayerReorder}
     * to re-stack MapLibre layers after a drag-to-reorder.
     */
    renderedLayerIds(): IterableIterator<string>;
    /**
     * Re-sort this layer's group children to match current DOM order —
     * the guard that keeps the layer's content drawn in DOM order, as
     * MapML.js draws it, when the DOM is mutated at runtime (script,
     * paste, drag-drop) after the initial parse. `<map-extent>`'s group,
     * and each run of `<map-feature>`s or `<map-tile>`s at its first
     * element; `#group` otherwise holds them in connection order. Any
     * legacy direct-child handles keep their relative order after them.
     * In each extent's group, the runs of `<map-tile>`s and
     * `<map-feature>`s a `<map-link rel="features">` response grafted
     * are put in the response's DOM order, link after link, in the
     * places they hold among the extent's other handles.
     *
     * Called from {@link MapmlViewer.notifyLayersChanged}'s coalesced
     * restack; the viewer runs the global leaf cascade afterwards.
     */
    reassertExtentOrder(): void;
    /**
     * Pan + zoom the viewer to this layer's extent.
     *
     * Fits the PCRS box of the layer's own {@link MapLayer.extent} at the
     * deepest whole level that shows it, clamped to its zoom range
     * (`renderer.fitPcrsBounds`). Matches MapML.js's `<map-layer>.zoomTo`:
     * `Util.getMaxZoom(bounds, map, minZoom, maxZoom)`.
     */
    /**
     * Resolves once the layer is attached to a viewer and, for a remote
     * (`src`) layer, its document has been fetched and grafted. Rejects if
     * that fetch fails, or after 5 seconds. Ported from MapML.js
     * `<map-layer>.whenReady()` (`src/layer.js`), polling included.
     */
    whenReady(): Promise<void>;
    zoomTo(): void;
    /**
     * Outer HTML for this layer, with its URLs made absolute, for the
     * layer context menu's “Copy Layer” action (see {@link resolvedOuterHTML}).
     */
    getOuterHTML(): string;
    /**
     * Serialise this `<map-layer>` and every direct-descendant
     * `<map-feature>` as a GeoJSON `FeatureCollection`. Mirrors
     * MapML.js's `<map-layer>.mapml2geojson(options)`.
     *
     * @see {@link mapml2geojson} for the option shape.
     */
    mapml2geojson(options?: Mapml2GeojsonOptions): Mapml2GeojsonFeatureCollection;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void;
    /**
     * Tally direct-child `<map-extent>` elements, and the runs of inline
     * `<map-feature>`s and `<map-tile>`s, to derive this layer's own
     * `disabled` state and reflect it to the attribute. Matches MapML.js's
     * `map-layer._validateDisabled`: the layer becomes disabled when it
     * has at least one of them and every extent is disabled and every run
     * out of view.
     *
     * Called by each `<map-extent>` after its own `#validateDisabled`
     * flips state, after its features or tiles change, on every map move,
     * and by `connectedCallback` so a layer with no content lands in a
     * defined state.
     */
    validateDisabled(): boolean;
    /**
     * The PCRS bounds of what this layer draws, for debug mode, as MapML.js
     * draws a rectangle for each map layer with `layerBounds` or
     * `extentBounds`: each run of its own `<map-feature>`s or `<map-tile>`s,
     * and each `tile`, `image` or `features` link that isn't disabled in each
     * of its `<map-extent>`s that is checked and not disabled (MapML.js only
     * puts those extents on the map, `map-extent._handleChange`).
     */
    drawnPcrsBounds(): PcrsBounds[];
    /**
     * Build the MapML.js-style layer-control fieldset for this `<map-layer>`.
     * Mirrors the DOM shape produced by `createLayerControlForLayer.js`:
     *
     *   fieldset.mapml-layer-item
     *     div.mapml-layer-item-properties
     *       label.mapml-layer-item-toggle  →  checkbox + span.mapml-layer-item-name
     *       div.mapml-layer-item-controls  →  remove button + settings button
     *     div.mapml-layer-item-settings (hidden)
     *       details.mapml-layer-item-opacity.mapml-control-layers
     *         summary + range input
     *       fieldset.mapml-layer-grouped-extents
     *         (each <map-extent>.getLayerControlHTML())
     *
     * `locale` is passed in by the {@link LayerControl} so all UI strings
     * (button titles, opacity summary) come from the same {@link Locale}
     * object that drives the rest of the viewer's chrome.
     */
    getLayerControlHTML(locale: Locale): HTMLFieldSetElement;
}
//# sourceMappingURL=map-layer.d.ts.map