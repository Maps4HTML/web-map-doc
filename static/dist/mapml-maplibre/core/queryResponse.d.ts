import { type AnyProjection, type PcrsBounds } from './crs';
import type { Locale } from '../i18n/locale';
/**
 * A single feature-shaped popup entry produced by parsing a
 * `<map-link rel="query">` server response. The shape matches what
 * `MapLibreRenderer.#buildFeatureContentDom` expects on its
 * `properties` bag \u2014 same slots the `<map-feature>` click-popup
 * pipeline consumes, so query responses reuse the identical popup
 * DOM + keyboard behaviour.
 *
 * `centerLng` / `centerLat` / `zoom` drive the popup's "Zoom to here"
 * link. Populated when we can extract a centroid from the returned
 * feature's `<map-geometry>` (works for MapML responses, GeoJSON
 * responses via `geojson2mapml`, and any WMS response whose null
 * geometries got replaced by a Point at the click location). Absent
 * for HTML / plain-text responses \u2014 the popup builder skips the
 * zoom-link when any of the three is missing.
 */
export interface QueryFeatureProperties {
    /**
     * Open-ended index signature. Query feature properties are
     * server-supplied bags; the fields declared below are the ones
     * this codebase canonicalizes and consumes explicitly, but the
     * shape is otherwise arbitrary. The signature is also what
     * lets a `QueryFeatureProperties[]` flow into the renderer's
     * `openContentPopup({ features: ReadonlyArray<Record<string,
     * unknown>> })` parameter without a cast.
     */
    [key: string]: unknown;
    /**
     * The feature's `<map-featurecaption>`, or the empty string.
     */
    caption: string;
    /**
     * HTML inserted verbatim into the popup body. For query responses
     * this is always a sandboxed `<iframe srcdoc>` wrapping the
     * server-supplied body (MapML.js parity \u2014 the iframe is the
     * origin isolation boundary between the host page and untrusted
     * server responses).
     */
    propertiesHtml: string;
    /**
     * GCRS longitude of the feature's centroid, derived from the
     * returned `<map-geometry>`'s bbox (Point features use the point
     * itself). Populated when the feature carries geometry. When
     * present alongside {@link centerLat} + {@link zoom}, the popup
     * renders the localised "Zoom to here" link that jumps the map to
     * that point.
     */
    centerLng?: number;
    /** GCRS latitude of the feature's centroid. See {@link centerLng}. */
    centerLat?: number;
    /**
     * Target zoom for the "Zoom to here" jump. Reads
     * `<map-feature zoom="N">` when the response declares one
     * (matches MapML.js's `getZoomToZoom` priority); otherwise the
     * map's current zoom, which the `<map-link>` replaces with the
     * zoom that fits {@link pcrsBounds} when the feature has them.
     */
    zoom?: number;
    /** Whether {@link zoom} is the feature's `zoom` attribute. */
    zoomFromAttribute?: boolean;
    /**
     * PCRS bounds of the feature's `<map-geometry>`, or for a lone point
     * (also a result without geometry, at the click) a tile centred on
     * it, as MapML.js's `<map-feature>.extent`: MapML.js's "Zoom to
     * here" zooms to the greatest zoom that shows them whole
     * (`getZoomToZoom`).
     */
    pcrsBounds?: PcrsBounds;
    /**
     * The feature's own zoom range, as MapML.js's `min` / `max` of a
     * queried feature: its `min` / `max` attribute, else the response's
     * `<map-meta name="zoom">`. Absent when neither gives one (the
     * query link's zoom range applies).
     */
    minZoom?: number;
    maxZoom?: number;
    /**
     * GCRS (WGS84 lon/lat) GeoJSON geometries for this feature, used to
     * paint a transient highlight overlay on the map while the query
     * popup is open. One entry per shape in the returned
     * `<map-geometry>` (a multi-shape geometry yields several). Present
     * for MapML and GeoJSON query responses that carry geometry
     * (including WMS GetFeatureInfo rows whose null geometry was
     * replaced by a Point at the click); absent for HTML / plain-text
     * responses. Matches MapML.js's `QueryHandler._query`, which adds
     * the returned features to the map as a highlighted feature layer
     * for the lifetime of the popup.
     */
    highlightGeometries?: GeoJSON.Geometry[];
}
/**
 * Parse a `<map-link rel="query">` server response into an array of
 * feature-shaped popup entries. The renderer opens a single popup
 * that cycles through this array via the `|< < N/total > >|` nav
 * bar; single-entry arrays render as `1/1` with prev/next disabled
 * (matches the static feature-click popup shape).
 *
 * Content-Type sniff:
 *
 *   - `text/mapml`, `application/vnd.mapml-mime-type`,
 *     `application/mapml+xml` \u2192 parse XML, extract every
 *     `<map-feature>` in the document. Malformed XML falls through
 *     to the iframe.
 *   - `application/json`, `application/geo+json`,
 *     `application/geojson` \u2192 JSON.parse, run
 *     {@link geojson2mapml} to synthesise a `<map-layer>`, extract
 *     its `<map-feature>` children. Null-geometry features get a
 *     Point at the click location before conversion (matches
 *     MapML.js's `_query` fallback). Malformed JSON falls through
 *     to the iframe.
 *   - `text/html`, `application/xhtml+xml`, `text/plain` and anything
 *     unrecognised \u2192 single feature with the whole body as an
 *     iframe, read as HTML (MapML.js `QueryHandler` parses every
 *     other response with the HTML parser into the same iframe).
 *
 * Empty responses (whole-body empty *or* a well-formed but empty
 * envelope like `{"type":"FeatureCollection","features":[]}` or
 * `<mapml-></mapml->`) yield a zero-length array \u2014 the caller
 * suppresses the popup entirely (matches MapML.js's
 * `if (layer._mapmlFeatures.length > 0) displayFeaturesPopup(\u2026)`).
 * *Un*recognisable JSON / XML falls through to the iframe as well,
 * so the author still sees the body for debugging.
 */
export declare function parseQueryResponse(contentType: string, body: string, clickLng: number, clickLat: number, projection: AnyProjection, locale: Locale, currentZoom: number, fallbackCs?: 'gcrs' | 'pcrs' | null, language?: string): QueryFeatureProperties[];
/**
 * Heuristic: does a GeoJSON payload carry projected (non-WGS84)
 * coordinates? Ports MapML.js's `_hasProjectedCoordinates` from
 * `src/mapml/handlers/QueryHandler.js` verbatim:
 *
 *   1. If the input has a top-level `crs` member (even though the
 *      RFC 7946 deprecates it, plenty of WMS servers still emit it
 *      to advertise the response CRS), treat as projected.
 *   2. Otherwise, sniff the first coordinate pair. Anything outside
 *      the WGS84 ranges (\u00b1180 lng, \u00b190 lat) can't be lat/lng.
 *
 * `Feature` and `FeatureCollection` wrappers are unpacked so the
 * check reaches the actual coordinate arrays.
 *
 * Exported for unit testing; the module-internal consumer is
 * {@link parseGeoJsonFeatures}.
 */
export declare function hasProjectedCoordinates(json: unknown): boolean;
//# sourceMappingURL=queryResponse.d.ts.map