/**
 * Pure model for `<map-feature>` geometry: parsing `<map-coordinates>` text
 * into typed shapes, and converting those shapes to GeoJSON (WGS84 lon/lat)
 * or to a PCRS bounding box.
 *
 * The renderer consumes only GeoJSON in GCRS (`[lon, lat]`), because that's
 * what MapLibre expects for a `geojson` source. The PCRS bbox is used by
 * `<map-feature>.extent` and by the owning `<map-layer>` to union in
 * feature-derived bounds when computing its own extent — matching MapML.js
 * where `MapFeatureLayer` contributes to `<map-layer>.extent` via
 * `_calculateBounds()`.
 *
 * v1 support:
 *   - Coordinate systems: `gcrs`, `pcrs`, and the zoom-scaled `tcrs` /
 *     `tilematrix`, in any MapML CRS.
 *   - Geometry types: `<map-point>`, `<map-linestring>`, `<map-polygon>`,
 *     `<map-multipoint>`, `<map-multilinestring>`, `<map-multipolygon>`.
 *   - Inner rings (holes) on polygons — each `<map-coordinates>` after
 *     the first inside a `<map-polygon>` becomes a hole ring.
 *
 * Deliberately out of scope: `<map-geometrycollection>` — deferred.
 */
import { type AnyProjection, type PcrsBounds } from './crs';
/**
 * Coordinate systems of `<map-feature>` geometry. `tcrs` and
 * `tilematrix` are scaled by a zoom (the feature's native zoom).
 */
export type FeatureCS = 'gcrs' | 'pcrs' | 'tcrs' | 'tilematrix';
export interface FeaturePointShape {
    kind: 'Point';
    coordinates: [number, number];
}
export interface FeatureLineStringShape {
    kind: 'LineString';
    coordinates: [number, number][];
}
export interface FeaturePolygonShape {
    kind: 'Polygon';
    /**
     * Ring array in GeoJSON order: `coordinates[0]` is the outer ring,
     * `coordinates[1..]` are inner rings (holes). Each ring is closed
     * (its first and last coordinate are identical).
     */
    coordinates: [number, number][][];
}
/**
 * All points of a `<map-multipoint>`, flattened across any
 * `<map-coordinates>` children (matches MapML.js's
 * `<map-multipoint>` semantics: one point per `x y` pair).
 */
export interface FeatureMultiPointShape {
    kind: 'MultiPoint';
    coordinates: [number, number][];
}
/**
 * One line per `<map-coordinates>` child of `<map-multilinestring>`.
 */
export interface FeatureMultiLineStringShape {
    kind: 'MultiLineString';
    coordinates: [number, number][][];
}
/**
 * One polygon per `<map-polygon>` child of `<map-multipolygon>`. Each
 * polygon carries its rings in GeoJSON order (`[outer, hole1, hole2, …]`),
 * so holes-in-multi-polygon are supported the same way as
 * holes-in-polygon.
 */
export interface FeatureMultiPolygonShape {
    kind: 'MultiPolygon';
    coordinates: [number, number][][][];
}
export type FeatureShape = FeaturePointShape | FeatureLineStringShape | FeaturePolygonShape | FeatureMultiPointShape | FeatureMultiLineStringShape | FeatureMultiPolygonShape;
/**
 * Normalise an author-supplied `cs` string. Returns `null` for unknown
 * values (`tcrs`, `tilematrix`, misspellings) so the caller can fall
 * back to a `<map-meta name="cs">` or the ultimate `gcrs` default,
 * matching MapML.js's `_getFallbackCS()`.
 */
export declare function parseGeometryCS(raw: string | null | undefined): 'gcrs' | 'pcrs' | null;
/**
 * {@link parseGeometryCS} plus the zoom-scaled `tcrs` and `tilematrix`
 * that MapML.js's `Util.pointToPCRSPoint` accepts — for a rendered
 * `<map-feature>`, which knows its native zoom.
 */
export declare function parseFeatureCS(raw: string | null | undefined): FeatureCS | null;
/**
 * Parse the text content of a `<map-coordinates>` element into a flat
 * `[x, y, x, y, …]` list of finite numbers. MapML.js's rules apply:
 * inline markup (e.g. `<map-span>` annotations) is stripped, and any
 * combination of whitespace and commas separates values.
 */
export declare function parseCoordinatesText(text: string): number[];
/**
 * Walk the children of a `<map-geometry>` element and produce the list
 * of typed {@link FeatureShape}s it contains. Recognised element names:
 * `<map-point>`, `<map-linestring>`, `<map-polygon>`,
 * `<map-multipoint>`, `<map-multilinestring>`, `<map-multipolygon>`.
 * All other children are ignored (with no warning — the author may
 * legitimately have commented-out or unsupported geometry mixed in).
 *
 * Structural conventions (match MapML.js's `Util.geojson2mapml` +
 * `path.js`): `<map-multipoint>` groups all points into (usually one)
 * `<map-coordinates>` child, `<map-multilinestring>` uses one
 * `<map-coordinates>` per line, `<map-multipolygon>` uses one
 * `<map-polygon>` per polygon (each with its own `<map-coordinates>`).
 */
export declare function shapesFromGeometry(geometry: Element): FeatureShape[];
/**
 * Same DOM walk as {@link shapesFromGeometry}, but also returns the
 * source element each shape came from and (when present) the nearest
 * enclosing `<map-a>` wrapper.
 *
 * The `source` element is the direct-descendant `<map-polygon>` /
 * `<map-linestring>` / `<map-multipoint>` / … under `<map-geometry>` —
 * the node MapML.js authors historically decorate with a `class`
 * attribute for CSS styling (Leaflet renders one SVG element per
 * geometry child and copies the `class` onto it). `<map-style>`
 * compilation reads the class from these source elements so a
 * `<map-polygon class="a">` under a `<map-feature>` picks up
 * `.a { fill: red }` rules, matching MapML.js behaviour.
 *
 * `<map-a>` / `<map-span>` wrappers around a shape are unwrapped —
 * the shape is emitted at the same "slot" as if the wrapper wasn't
 * there. When the shape sits under one or more `<map-a>` wrappers,
 * the *innermost* one is returned as `linkWrapper` so callers can
 * lift its `href` / `target` / `type` / `inplace` attributes into the
 * emitted GeoJSON feature's properties (MapML.js's `_convertWrappers`
 * behaves similarly — the innermost `<map-a>` on the wrapper stack
 * wins, as it does for each path MapML.js draws per shape). A
 * `<map-a>` run inside `<map-coordinates>` is not a wrapper of the
 * shape: see {@link featureIndexStops}.
 *
 * `<map-geometrycollection>` is also unwrapped so a `<map-a>` around
 * a whole collection lifts a link onto every emitted shape inside it,
 * and shapes at the top level of a collection contribute individually.
 */
export declare function shapesFromGeometryWithSource(geometry: Element): Array<{
    shape: FeatureShape;
    source: Element;
    linkWrapper: Element | null;
}>;
/** Convert a source-CS pair to GCRS `[lon, lat]` in `projection`. */
export declare function toGcrsPoint(x: number, y: number, cs: FeatureCS, projection: AnyProjection, zoom?: number): [number, number];
/**
 * Convert typed shapes to GeoJSON `Feature`s in GCRS (WGS84 lon/lat).
 * The `properties` argument is copied verbatim onto every emitted
 * feature (typically `{ caption }` from `<map-featurecaption>`).
 * `zoom` scales `tcrs` / `tilematrix` coordinates.
 */
export declare function shapesToGeoJson(shapes: readonly FeatureShape[], cs: FeatureCS, projection: AnyProjection, properties?: Record<string, unknown>, zoom?: number): GeoJSON.Feature[];
/**
 * One contiguous boundary run of a shape, split at `<map-span>`
 * boundaries. `className` is the span's `class` attribute for a
 * span-wrapped run, or `null` for a bare-text run or a span without
 * one (which inherit the geometry's own class). Coordinates are in GCRS `[lon, lat]`.
 */
export interface BoundarySegment {
    coordinates: [number, number][];
    className: string | null;
    /** The span's inline `style` attribute, if any. */
    style?: string | null;
}
/** Whether any `<map-coordinates>` inside `el` wraps a `<map-span>`. */
export declare function elementHasCoordinateSpans(el: Element): boolean;
/**
 * Extract a shape's boundary as an ordered list of {@link BoundarySegment}s,
 * preserving the `<map-span class="…">` annotations GeoServer uses to
 * mark tile-clip edges. Each `<map-coordinates>` under `el` is walked
 * child-node by child-node: text runs become `className: null`
 * segments (real boundary, stroked with the geometry's own class),
 * `<map-span>` runs become `className: <span class>` segments (a
 * `.bbox { display:none }` rule then hides the tile-edge runs).
 *
 * MapLibre can't per-segment-style one geometry's outline, so the
 * caller emits these as separate `LineString` features for the stroke
 * while the polygon geometry itself carries only the fill. Returns
 * `[]` when `el` has no spans (caller keeps the whole-geometry stroke).
 *
 * A span wraps just the segments it styles, so a text run is joined to
 * its neighbouring spans: it starts at the last vertex of the span
 * before it and ends at the first vertex of the span after it. In a
 * `closed` shape (a polygon ring) the runs wrap around. Ported from
 * MapML.js `features/path.js` `_generateOutlinePoints`.
 */
export declare function boundarySegmentsFromElement(el: Element, cs: FeatureCS, projection: AnyProjection, zoom?: number, closed?: boolean): BoundarySegment[];
/**
 * Compute the PCRS bounding box that covers every coordinate in the
 * given shapes. Returns `null` when no coordinates were seen.
 *
 * Ported from MapML.js `<map-feature>` `_memoizeExtent`: the box is
 * taken in the source `cs` and its two corners are converted with
 * `Util.boundsToPCRSBounds` (`zoom` scales `tcrs` / `tilematrix`).
 * For `gcrs` that is the projected lon/lat box — the vertices' own
 * PCRS box in OSMTILE and WGS84, where x depends on lon alone and y
 * on lat alone, but not in a conic or polar CRS (CBMTILE, APSTILE).
 */
export declare function shapesToPcrsBounds(shapes: readonly FeatureShape[], cs: FeatureCS, projection: AnyProjection, zoom?: number): PcrsBounds | null;
/**
 * The PCRS bounding box of the shapes' vertices, each converted to PCRS
 * before it is boxed. Returns `null` when no coordinates were seen.
 *
 * Ported from MapML.js `features/path.js` `_coordinateToArrays`, which
 * builds each rendered path's `_bounds` this way; the feature index
 * overlay tests those against its reticle. Unlike
 * {@link shapesToPcrsBounds} (the feature's `.extent`), it is the true
 * box of the drawn shape in a conic or polar CRS, and a lone point
 * stays a point.
 */
export declare function shapesToVertexPcrsBounds(shapes: readonly FeatureShape[], cs: FeatureCS, projection: AnyProjection, zoom?: number): PcrsBounds | null;
/**
 * Grow a lone point's (empty) PCRS box to a tile-sized box centred on
 * the point, at `zoom`.
 *
 * Ported from MapML.js `map-feature.js` `_memoizeExtent`, which offsets
 * the point by half a tile in TCRS before converting back, so a point
 * feature's `.extent` — and the layer bounds the debug overlay draws
 * from it — is a tile rather than a degenerate rectangle.
 */
export declare function pointBoundsToTileBounds(bounds: PcrsBounds, zoom: number, projection?: AnyProjection): PcrsBounds;
/**
 * A keyboard focus stop of a feature besides the feature itself: a
 * `<map-a>` (or `<map-span tabindex>`) run inside `<map-coordinates>`,
 * or a `<map-geometrycollection>` member wrapped in a `<map-a>` of its
 * own. MapML.js draws each as its own SVG path and indexes it when it
 * has a `tabindex` (features/geometry.js `updateInteraction`).
 */
export interface FeatureIndexPart {
    /** PCRS centre of the part's coordinates' bounds. */
    center: [number, number];
    /** The part's coordinates, in PCRS. */
    points: [number, number][];
    /** The `<map-a href>` the part links with, if any. */
    link: Element | null;
    /** The part's own `aria-label`, if any. */
    label: string | null;
}
/** Where a feature sits in the feature index, and its focusable parts. */
export interface FeatureIndexStops {
    /**
     * PCRS centre of the bounds of the feature's member shapes' own
     * bounds-centres (MapML.js geometry.js `getPCRSCenter`); `null` when
     * the geometry has no coordinates.
     */
    center: [number, number] | null;
    /** The `<map-a href>` the feature as a whole links with, if any. */
    link: Element | null;
    /** Focusable sub-parts, in MapML.js's index insertion order. */
    parts: FeatureIndexPart[];
}
/**
 * The feature index stops of a `<map-geometry>`, ported from MapML.js:
 * MapFeatureLayer `_geometryToLayer` (one path per shape), path.js
 * `_convertMarkup` (a shape whose parent is a `<map-a>` below a
 * collection gets `tabindex=0`) and `_coordinateToArrays` (each element
 * inside `<map-coordinates>` is a sub-part, given `tabindex=0` when it
 * links), and geometry.js `getPCRSCenter` / `updateInteraction`.
 * Coordinates convert to PCRS as `Util.pointToPCRSPoint` does.
 */
export declare function featureIndexStops(geometry: Element, cs: FeatureCS, projection: AnyProjection, zoom?: number): FeatureIndexStops;
//# sourceMappingURL=feature.d.ts.map