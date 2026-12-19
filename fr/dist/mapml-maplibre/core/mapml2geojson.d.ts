/**
 * TypeScript port of MapML.js's `Util.mapml2geojson`
 * (`../MapML.js/src/mapml/utils/Util.js`) — reverse direction of
 * {@link geojson2mapml}. Takes a `<map-layer>` (or `<map-feature>`)
 * element and returns a plain GeoJSON object.
 *
 * Design goals — MapML.js's output shape mirrored field-for-field so
 * pages that call `M.mapml2geojson(...)` on either implementation
 * receive identical `FeatureCollection` documents:
 *
 *   ```ts
 *   {
 *     title: 'Layer Label',
 *     type: 'FeatureCollection',
 *     bbox?: [minLon, minLat, maxLon, maxLat],   // from <map-meta name="extent">
 *     features: [
 *       { type: 'Feature',
 *         geometry: { type: 'Point', coordinates: [...] },
 *         properties: { key: value, ... } }
 *     ]
 *   }
 *   ```
 *
 * Coordinate systems:
 *  - Each `<map-feature>` is read at its effective `cs`
 *    (`<map-geometry cs>` \u2192 parent layer's `<map-meta name="cs">`
 *    \u2192 `gcrs`) via {@link resolveFeatureCs}.
 *  - `options.transform` (default `true`) reprojects coordinates to
 *    GCRS (WGS84 `[lon, lat]`). For `gcrs` inputs this is a passthrough;
 *    for `pcrs` inputs it's the projection's PCRS\u2192GCRS transform
 *    ({@link pcrsToGcrs}); `tcrs` and `tilematrix` inputs are first
 *    scaled to PCRS at the feature's native `zoom`.
 *  - `options.transform === false` emits coordinates verbatim in the
 *    source CS. Matches MapML.js's "author knows what they're doing"
 *    escape hatch.
 *
 * `<map-properties>` handling (mirrors MapML.js `Util.mapml2geojson`
 * per-feature branches):
 *  - No `<map-properties>` \u2192 `properties: null`.
 *  - `options.propertyFunction(el)` present \u2192 its return value is
 *    assigned as `properties`.
 *  - `<map-properties>` contains a `<table>` \u2192 parsed via
 *    {@link table2properties} (drops `<thead>`, then key/value from
 *    each `<tr>`'s first two cells).
 *  - Otherwise \u2192 `{ prop0: <innerHTML with all HTML tags
 *    stripped> }`. For per-feature `mapml2geojson` (`MapFeature.mapml2geojson`),
 *    whitespace is also removed \u2014 upstream quirk faithfully
 *    reproduced.
 *
 * Deliberately renderer-agnostic (no MapLibre imports); safe to import
 * from tests, tools, or the paste pipeline.
 */
import { type AnyProjection } from './crs';
import { type FeatureCS } from './feature';
/** Options accepted by every `mapml2geojson` entry point. */
export interface Mapml2GeojsonOptions {
    /**
     * Callback that maps a `<map-properties>` element to a plain JSON
     * object used as the emitted feature's `properties`. Overrides the
     * default table / stripped-innerHTML paths.
     */
    propertyFunction?: (propertiesEl: Element) => Record<string, unknown> | null;
    /**
     * When `true` (default), coordinates are reprojected to GCRS
     * (`[lon, lat]`). When `false`, coordinates are emitted verbatim
     * in the source `cs`.
     */
    transform?: boolean;
    /**
     * Projection used to interpret `pcrs` coordinates. Optional \u2014
     * defaults to the parent viewer's `projection` attribute, or
     * `OSMTILE` when the layer isn't in the DOM yet. Only consulted
     * when a feature's effective `cs` is `pcrs`.
     */
    projection?: AnyProjection;
}
/** GeoJSON output shape mirrored from MapML.js. */
export interface Mapml2GeojsonFeatureCollection {
    title: string;
    type: 'FeatureCollection';
    bbox?: [number, number, number, number];
    features: Mapml2GeojsonFeature[];
}
export interface Mapml2GeojsonFeature {
    type: 'Feature';
    geometry: Mapml2GeojsonGeometry | Record<string, never>;
    properties: Record<string, unknown> | null;
}
export type Mapml2GeojsonGeometry = {
    type: 'Point';
    coordinates: [number, number];
} | {
    type: 'LineString';
    coordinates: [number, number][];
} | {
    type: 'Polygon';
    coordinates: [number, number][][];
} | {
    type: 'MultiPoint';
    coordinates: [number, number][];
} | {
    type: 'MultiLineString';
    coordinates: [number, number][][];
} | {
    type: 'MultiPolygon';
    coordinates: [number, number][][][];
} | {
    type: 'GeometryCollection';
    geometries: Mapml2GeojsonGeometry[];
};
/**
 * Convert a `<map-layer>` element to a GeoJSON `FeatureCollection`.
 *
 * Mirrors MapML.js's `Util.mapml2geojson`. Reads `<map-meta name="extent">`
 * for the top-level `bbox` and every direct-descendant `<map-feature>`
 * for the features array.
 */
export declare function mapml2geojson(layer: Element, options?: Mapml2GeojsonOptions): Mapml2GeojsonFeatureCollection;
/**
 * Convert a single `<map-feature>` to a GeoJSON `Feature`.
 *
 * `layerCsFallback` supplies the effective `cs` when the feature's own
 * geometry doesn't set one \u2014 usually the owning layer's
 * `<map-meta name="cs">`. Exposed so `MapFeature.mapml2geojson` can
 * short-circuit the layer lookup. `ofFeature` selects the per-feature
 * `prop0`, without whitespace (MapML.js `<map-feature>.mapml2geojson`).
 */
export declare function featureToGeoJson(featureEl: Element, options?: Mapml2GeojsonOptions, layerCsFallback?: FeatureCS | null, projectionOverride?: AnyProjection, ofFeature?: boolean): Mapml2GeojsonFeature;
/**
 * Parse an HTML `<table>` into a `{ key: value }` record, mirroring
 * MapML.js's `Util._table2properties`.
 *
 * The `<thead>` (if present) is dropped; every remaining `<tr>` yields
 * one property whose key is the first cell's `innerHTML` and value the
 * second cell's `innerHTML`. Values remain HTML strings \u2014 same
 * quirk as upstream.
 */
export declare function table2properties(table: Element): Record<string, unknown>;
//# sourceMappingURL=mapml2geojson.d.ts.map