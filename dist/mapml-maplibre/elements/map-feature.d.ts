import { extentPcrsBounds, type MapmlExtent, type PcrsBounds } from '../core/crs';
import { type FeatureCS, type FeatureShape } from '../core/feature';
import { type Mapml2GeojsonFeature, type Mapml2GeojsonOptions } from '../core/mapml2geojson';
import { MapLayer } from './map-layer';
import type { MapmlViewer } from './mapml-viewer';
/**
 * `<map-feature>` — vector map feature.
 *
 * A container for a feature's accessible name (`<map-featurecaption>`),
 * scalar properties (`<map-properties>`), and its geometry
 * (`<map-geometry>` → `<map-point>` / `<map-linestring>` / `<map-polygon>`).
 *
 * Rendering is aggregated: every `<map-feature>` under the same
 * `<map-layer>` contributes to a single per-layer GeoJSON source in the
 * MapLibre renderer (mirrors MapML.js's `MapFeatureLayer`, which is one
 * Leaflet layer per `<map-layer>`). The owning layer rebuilds and
 * re-uploads the FeatureCollection on any structural change (feature
 * add / remove / attribute / subtree mutation), coalesced onto the
 * next microtask.
 *
 * v1 slice — inline features under `<map-layer>` only. Not yet
 * supported: `<map-feature>` under `<map-link rel="features">` (remote
 * / templated feature docs), the focus-proxy a11y overlay, and the
 * in-popup next/previous feature navigation. `<map-featurecaption>`
 * renders as a hover tooltip; `<map-properties>` renders as a
 * click-popup with a "Zoom to here" link — see
 * {@link MapLibreRenderer} for the popup pipeline. Per-feature `min`
 * / `max` zoom filtering *is* live: each feature's resolved range is
 * baked into its GeoJSON `properties` and gated by a data-driven
 * filter on the renderer's fill/line/circle sub-layers (see
 * `featureZoomFilter` in `../renderer/MapLibreRenderer.ts`),
 * matching MapML.js's per-feature `_checkRender` gate, which applies
 * only to a `<map-layer>`'s own (static) features.
 */
export declare class MapFeature extends HTMLElement {
    #private;
    static readonly observedAttributes: readonly ["zoom", "min", "max"];
    get viewer(): MapmlViewer | null;
    get parentLayer(): MapLayer | null;
    /**
     * Native zoom: what `tcrs` / `tilematrix` coordinates are scaled by.
     * Ported from MapML.js `get zoom()`: the `zoom` attribute; for a
     * templated feature (under a `<map-link>`) then the `<map-meta
     * name="zoom">` `value`, else its `max`; otherwise the viewer's zoom
     * when the feature connected (`_initialZoom`), so that a static
     * feature's coordinates don't move as the map zooms.
     */
    get zoom(): number;
    set zoom(value: number);
    /**
     * Minimum render zoom. Attribute takes precedence; otherwise falls
     * back to the closest ancestor `<map-meta name="zoom">` (walk crosses
     * shadow-root boundaries so a grafted `<map-head>` `<map-meta>`
     * inside `<map-link rel="features">.shadowRoot` is honoured before
     * the outer `<map-layer>`'s), then to the projection's minimum
     * zoom (`0` for OSMTILE). Matches MapML.js's static-feature `get
     * min()` cascade.
     */
    get min(): number;
    set min(value: number);
    /**
     * Maximum render zoom. Attribute takes precedence; otherwise falls
     * back to the closest ancestor `<map-meta name="zoom">` (walk crosses
     * shadow-root boundaries — see {@link min}), then to the projection's
     * maximum zoom (24 for OSMTILE). Matches MapML.js's static-feature
     * `get max()` cascade.
     */
    get max(): number;
    set max(value: number);
    /** The (first) direct-child `<map-geometry>` element, or `null`. */
    get geometryEl(): Element | null;
    /**
     * Accessible name from the direct-child `<map-featurecaption>`,
     * trimmed: of several, the one in the language that best suits the
     * viewer's (MapML.js `Util.featureCaption`).
     */
    get featureCaption(): string;
    /** The (first) direct-child `<map-properties>` element, or `null`. */
    get propertiesEl(): Element | null;
    /**
     * Author-supplied HTML content of `<map-properties>` (empty when the
     * element is absent). Mirrors MapML.js's
     * `feature.querySelector('map-properties').innerHTML`, which is fed
     * verbatim into the popup's `mapml-popup-content` div. The value is
     * trusted (inline authoring under the page author's control); the
     * renderer inserts it via `insertAdjacentHTML`, which does not
     * execute inline `<script>` per the HTML spec.
     */
    get propertiesHtml(): string;
    /**
     * Resolved coordinate system for this feature's `<map-geometry>`.
     *
     * Priority (matches MapML.js's `_getFallbackCS`):
     *   1. `<map-geometry cs="…">` attribute (`gcrs`, `pcrs`, `tcrs` or
     *      `tilematrix`; unknown values fall through).
     *   2. Closest ancestor `<map-meta name="cs">` — walk crosses
     *      shadow-root boundaries so a grafted `<map-head>`
     *      `<map-meta>` inside `<map-link rel="features">.shadowRoot`
     *      (typical for GeoServer's `mapmlfeatures:true` response)
     *      wins over any outer `<map-layer>` default.
     *   3. Ultimate default: `gcrs`.
     */
    get cs(): FeatureCS;
    /** Parsed typed shapes from the `<map-geometry>` subtree. */
    get shapes(): FeatureShape[];
    /**
     * GeoJSON `Feature`s (in GCRS `[lon, lat]`, ready for MapLibre) that
     * this element contributes to its owning layer's aggregated source.
     * Each `<map-geometry>` child (`<map-polygon>`, `<map-linestring>`,
     * `<map-multipolygon>`, …) becomes one `Feature`; caption + min /
     * max / zoom ride along as `properties` so downstream renderers /
     * event handlers can key off them.
     *
     * Per-shape `class` handling: the `class` attribute is read off the
     * geometry-child element (`<map-polygon class="a">`) because that's
     * where MapML.js authors have historically placed it — MapML.js
     * renders one SVG element per geometry child and Leaflet applies
     * the class there. `<map-feature class="…">` is honoured as a
     * fallback for authors who class the containing element instead.
     *
     * `<map-multipolygon>` / `<map-multilinestring>` are single-shape
     * emitters even though they contain multiple `<map-polygon>` /
     * `<map-coordinates>` children — MapLibre's data-driven `class`
     * paint is per-feature, not per-ring. When the parent multi-*
     * element carries no class of its own, we hoist the first child's
     * class onto the emitted feature. This matches every real-world
     * MapML doc I've seen (Alabama / Alaska / Wisconsin in the
     * choropleth demos all class every `<map-polygon>` inside a
     * `<map-multipolygon>` identically, and the intent is clearly
     * "paint the whole multi-polygon this colour").
     */
    toGeoJsonFeatures(options?: {
        projection?: string;
    }): GeoJSON.Feature[];
    /**
     * PCRS bounding box that covers every coordinate in this feature.
     * Used by the owning `<map-layer>` to union feature-derived bounds
     * into its own `.extent` — matching MapML.js's
     * `MapFeatureLayer._computeLayerBounds()` behaviour.
     */
    get pcrsBounds(): PcrsBounds | null;
    /**
     * The multi-CRS extent envelope for this feature (matches MapML.js's
     * `<map-feature>.extent`). Zoom range uses this feature's own
     * `min`/`max` fallback chain, and its native {@link zoom} twice
     * (MapML.js `_getZoomBounds`).
     */
    get extent(): MapmlExtent | null;
    /**
     * MapML.js JS-API parity: return the ancestor `<mapml-viewer>` /
     * `<map-layer>` for this feature. Thin aliases for the
     * shadow-crossing {@link viewer} / {@link parentLayer} getters,
     * kept for source compatibility with MapML.js callers
     * (`feature.getMapEl()` / `feature.getLayerEl()`). Shadow-crossing
     * so a feature grafted inside a `<map-layer src="…">` remote-content
     * shadow root — or a viewer inside another custom element's shadow
     * root — still resolves the enclosing viewer / layer.
     */
    getMapEl(): MapmlViewer | null;
    getLayerEl(): MapLayer | null;
    /**
     * Centre the map on this feature's extent at {@link getZoomToZoom}
     * (MapML.js `<map-feature>.zoomTo`). No-op if the feature has no
     * geometry or the map isn't ready.
     */
    zoomTo(): void;
    /**
     * Where {@link zoomTo} goes: the extent's PCRS bounds, centred at
     * {@link getZoomToZoom}, or `null` when the feature has no map. A
     * popup keeps it for its "Zoom to here" link, which must work after
     * the feature it was opened on is replaced (a templated layer
     * re-fetches when the popup pans the map into view).
     * @internal
     */
    zoomToTarget(): {
        bounds: ReturnType<typeof extentPcrsBounds>;
        zoom: number;
    } | null;
    /**
     * Port of MapML.js `getZoomToZoom()`: the `zoom` attribute, else the
     * deepest level showing the whole extent kept within `min` / `max`;
     * either way kept within the layer's zoom range.
     */
    getZoomToZoom(): number;
    /**
     * Serialise this `<map-feature>` as a GeoJSON `Feature`. Mirrors
     * MapML.js's `<map-feature>.mapml2geojson(options)`. Uses the same
     * property-extraction + coordinate-transform semantics as
     * {@link mapml2geojson} on `<map-layer>`.
     */
    mapml2geojson(options?: Mapml2GeojsonOptions): Mapml2GeojsonFeature;
    /**
     * MapML.js `<map-feature>.click()`: follows the feature's link,
     * dispatches a cancelable `click` (with a synthetic `originalEvent`),
     * then toggles its `<map-properties>` popup (see
     * {@link MapLibreRenderer.clickFeature}).
     */
    click(): void;
    /** Focus this feature's focus stop (MapML.js `<map-feature>.focus()`). */
    focus(options?: FocusOptions): void;
    /** While this feature's focus stop has focus, focus the map instead. */
    blur(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
}
//# sourceMappingURL=map-feature.d.ts.map