/**
 * MapML coordinate transforms, axis helpers, and the multi-CRS *extent
 * envelope* shape exposed by
 * `<mapml-viewer>.extent`, `<map-layer>.extent`, and
 * `<map-extent>.extent`.
 *
 * The envelope produced by {@link formatPcrsExtent} matches MapML.js's
 * `Util._convertAndFormatPCRS` output field-for-field so that author
 * code reading `viewer.extent.topLeft.pcrs.horizontal` etc. is
 * portable across the Leaflet-backed reference implementation and this
 * MapLibre-backed port.
 *
 * MapML.js reaches these transforms via `proj4leaflet` and the
 * `resolutions` table on each `M[projection]` object; the port's
 * equivalents are the {@link TiledCrs} objects in `./projections`. The
 * projection-taking functions here ({@link gcrsToPcrs},
 * {@link pcrsToTcrs}, …) work for every MapML CRS; OSMTILE keeps its
 * closed-form Web Mercator formulas (the `osmtile*` functions, which
 * are Leaflet's `CRS.EPSG3857`, as in MapML.js).
 *
 * MapML defines four coordinate reference systems that the URL template
 * engine and `<map-input>` bounds derivation care about
 * (https://maps4html.org/web-map-doc/docs/elements/input/#axis):
 *
 *   - **GCRS**: geographic WGS84 in degrees. Axes `longitude`, `latitude`.
 *   - **PCRS**: projected coordinates in the projection's native units
 *     (meters for OSMTILE). Axes `easting`, `northing`.
 *   - **TCRS**: tile-coordinate reference system, pixel-ish at a specific
 *     zoom (i.e. `pixel = tile * tileSize`). Axes `x`, `y`.
 *   - **TILEMATRIX**: integer tile column/row at a specific zoom. Axes
 *     `column`, `row`.
 *
 * The `MAP` / `TILE` CS (axes `i`, `j`) exist for click-to-query
 * templating; they are not usable to derive an extent bbox and are
 * therefore excluded from the CS helpers below.
 */
import type { MapmlProjection } from './projection';
import { MAX_MERCATOR_LATITUDE, type MapmlCrsName } from './projections';
export { MAX_MERCATOR_LATITUDE };
/**
 * A projection name the CRS functions accept: any MapML CRS (and the
 * port's `GLOBE` alias of OSMTILE). Unknown names are treated as OSMTILE
 * (MapML.js's `M.FALLBACK_PROJECTION`).
 */
export type AnyProjection = MapmlProjection | MapmlCrsName | (string & {});
/** MapML coordinate systems recognised for extent derivation. */
export type MapmlCS = 'TILEMATRIX' | 'PCRS' | 'GCRS' | 'TCRS';
/** A single 2D coordinate in the shape used by `topLeft.pcrs` / `topLeft.gcrs` etc. */
export interface MapmlCoord {
    horizontal: number;
    vertical: number;
}
/** One corner of an extent envelope; matches MapML.js's `topLeft` / `bottomRight`. */
export interface EnvelopeCorner {
    /** Per-zoom-level array (25 entries for OSMTILE), tile-pixel coordinates. */
    tcrs: MapmlCoord[];
    /** Per-zoom-level array (25 entries for OSMTILE), fractional tile column/row. */
    tilematrix: MapmlCoord[];
    /** Geographic WGS84 (`{ horizontal: lon, vertical: lat }`). */
    gcrs: MapmlCoord;
    /** Projected native units (`{ horizontal: easting, vertical: northing }` for OSMTILE). */
    pcrs: MapmlCoord;
}
/**
 * The multi-CRS extent envelope exposed by `<mapml-viewer>.extent`,
 * `<map-layer>.extent`, and `<map-extent>.extent`.
 *
 * Matches MapML.js's `map-extent` / `layer` / `mapml-viewer` `extent`
 * getter output. `zoom` uses the MapML.js field names (`minZoom` /
 * `maxZoom`, not `min` / `max`) so cross-implementation code reads the
 * same fields.
 */
export interface MapmlExtent {
    topLeft: EnvelopeCorner;
    bottomRight: EnvelopeCorner;
    /**
     * The native zooms (`minNativeZoom` / `maxNativeZoom`): a `<map-feature>`'s
     * own zoom, and for `<map-layer>` / `<map-extent>` the union of their
     * content's, as MapML.js's `zoomBounds`.
     */
    zoom: {
        minZoom: number;
        maxZoom: number;
        minNativeZoom?: number;
        maxNativeZoom?: number;
    };
    projection: AnyProjection;
}
/** Internal representation of a PCRS bbox: `{ min: [x, y], max: [x, y] }`. */
export interface PcrsBounds {
    min: [number, number];
    max: [number, number];
}
/** OSMTILE tile size (pixels) \u2014 matches Leaflet/MapLibre's default. */
export declare const OSMTILE_TILE_SIZE = 256;
/** * OSMTILE resolutions table \u2014 meters per pixel at each zoom level.
 *
 * Matches MapML.js's `M.OSMTILE.options.resolutions` byte-for-byte
 * (`src/mapml/GlobalM.js`). 25 entries, so max zoom = 24. The
 * multi-CRS envelope's `tcrs` / `tilematrix` arrays have this length.
 */
export declare const OSMTILE_RESOLUTIONS: readonly number[];
/**
 * OSMTILE forward: `[lon, lat]` in degrees \u2192 `[easting, northing]` in
 * meters (EPSG:3857). Latitudes are clamped to the Web Mercator valid
 * range (\u00b185.05112878\u00b0) to avoid `-Infinity` at the poles.
 */
export declare function osmtileGcrsToPcrs(lon: number, lat: number): [number, number];
/** OSMTILE inverse: `[easting, northing]` meters \u2192 `[lon, lat]` degrees. */
export declare function osmtilePcrsToGcrs(x: number, y: number): [number, number];
/**
 * OSMTILE PCRS \u2192 TCRS at a zoom level.
 *
 * Matches Leaflet's `L.CRS.EPSG3857.transformation.transform(pcrs, scale)`
 * (with `scale = 256 * 2^zoom`), which is what MapML.js's
 * `_convertAndFormatPCRS` calls per-zoom to build the TCRS array. Y is
 * flipped: TCRS Y grows southward (pixel space), while PCRS Y grows
 * northward.
 */
export declare function osmtilePcrsToTcrs(x: number, y: number, zoom: number): MapmlCoord;
/**
 * OSMTILE `<map-input axis="column|row" units="tilematrix">` \u2192 PCRS.
 *
 * Closed-form: at zoom `z` the tile grid spans `2^z` tiles across; row
 * 0 is at the top (Web Mercator convention, matching MapML.js's
 * TILEMATRIX axis). Returns PCRS in meters.
 */
export declare function osmtileTilematrixToPcrs(col: number, row: number, zoom: number): [number, number];
/**
 * OSMTILE `<map-input axis="x|y" units="tcrs">` \u2192 PCRS.
 * TCRS is tile-pixel space at a specific zoom (`tile = pixel / tileSize`).
 */
export declare function osmtileTcrsToPcrs(x: number, y: number, zoom: number): [number, number];
/** `[lon, lat]` → PCRS `[x, y]` in `projection` (MapML.js `M[p].project`). */
export declare function gcrsToPcrs(projection: AnyProjection, lon: number, lat: number): [number, number];
/** PCRS `[x, y]` in `projection` → `[lon, lat]` (MapML.js `M[p].unproject`). */
export declare function pcrsToGcrs(projection: AnyProjection, x: number, y: number): [number, number];
/**
 * PCRS → TCRS pixels at a zoom (MapML.js
 * `M[p].transformation.transform(pcrs, M[p].scale(zoom))`).
 */
export declare function pcrsToTcrs(projection: AnyProjection, x: number, y: number, zoom: number): MapmlCoord;
/** TCRS pixels at a zoom → PCRS (MapML.js `Util.pixelToPCRSPoint`). */
export declare function tcrsToPcrs(projection: AnyProjection, x: number, y: number, zoom: number): [number, number];
/** Tile column / row at a zoom → PCRS of the tile's top-left corner. */
export declare function tilematrixToPcrs(projection: AnyProjection, col: number, row: number, zoom: number): [number, number];
/** A projection's tile size in pixels (`M[p].options.crs.tile.bounds.max.x`). */
export declare function projectionTileSize(projection: AnyProjection): number;
/** Whether `projection` names a MapML CRS (or the `GLOBE` alias). */
export declare function isKnownProjection(projection: string): boolean;
/**
 * Map a `<map-input axis>` value to the coordinate system it belongs to,
 * or `null` for the `i`/`j` axes (pixel-in-map / pixel-in-tile, not
 * usable to derive a geographic bbox).
 */
export declare function axisToCS(axis: string): MapmlCS | null;
/** Given a CS, return `[horizontalAxis, verticalAxis]`. */
export declare function csToAxes(cs: MapmlCS): [string, string];
/**
 * `'x'` for horizontal axes (`column`, `easting`, `longitude`, `x`),
 * `'y'` for vertical axes (`row`, `northing`, `latitude`, `y`), `null`
 * otherwise.
 */
export declare function axisToXY(axis: string): 'x' | 'y' | null;
/** A pair of horizontal `[min, max]` and vertical `[min, max]` in a single CS. */
export interface AxisPair {
    cs: MapmlCS;
    hMin: number;
    hMax: number;
    vMin: number;
    vMax: number;
}
/**
 * Convert an {@link AxisPair} to a {@link PcrsBounds}. `zoom` is only
 * consulted for `TILEMATRIX` / `TCRS` (where the mapping to projected
 * space depends on the tile pyramid level); pass `0` when unused.
 *
 * Unknown projections return `null` \u2014 the caller warns.
 *
 * The output PCRS bbox is *normalised* so `min.x < max.x` and
 * `min.y < max.y`, independent of the incoming axis orientation
 * (TILEMATRIX / TCRS grow their vertical axis southward; PCRS / GCRS
 * grow theirs northward).
 */
export declare function axisPairToPcrsBounds(pair: AxisPair, projection: AnyProjection, zoom: number): PcrsBounds | null;
/**
 * Whole-projection PCRS bbox (`M[p].options.bounds`). OSMTILE (and its
 * GLOBE alias) spans \u00b1{@link HALF_C} on both axes.
 */
export declare function projectionPcrsBounds(projection: AnyProjection): PcrsBounds;
/**
 * Rows in `projection`'s tile matrix at `zoom` — what a TMS row is
 * counted back from. `2^zoom` for OSMTILE; WGS84's matrix is twice as
 * wide as it is tall, so its rows are `2^zoom` too.
 */
export declare function tileMatrixRows(projection: AnyProjection, zoom: number): number;
/**
 * The `[west, south, east, north]` longitude/latitude box covering PCRS
 * `bounds`, what a location input whose `axis` is `longitude` or
 * `latitude` is filled from (MapML.js `Util.pcrsBoundsToGcrsBounds`). In
 * OSMTILE and WGS84 it is the box's corners, not limited to the earth;
 * elsewhere the box round its edges, which in a conic or azimuthal
 * projection peak in latitude nearest a pole, taken right round when it
 * holds a pole or crosses the antimeridian.
 */
export declare function pcrsBoundsToGcrsBox(projection: AnyProjection, bounds: PcrsBounds): [number, number, number, number];
/**
 * A `[west, south, east, north]` lng/lat box containing PCRS `bounds`,
 * for a MapLibre source's `bounds` (which MapLibre projects back to its
 * own grid, so a box too big only costs tile requests). OSMTILE's
 * boxes stay boxes; elsewhere it is {@link pcrsBoundsToGcrsBox} limited
 * to the earth.
 */
export declare function pcrsBoundsToLngLatBox(projection: AnyProjection, bounds: PcrsBounds): [number, number, number, number];
/**
 * Maximum zoom level supported by a projection's tile pyramid (i.e.
 * `resolutions.length - 1`). 24 for OSMTILE, matching MapML.js.
 */
export declare function projectionMaxZoom(projection: AnyProjection): number;
/**
 * Emit the multi-CRS extent envelope for a PCRS bounding box.
 *
 * Field-for-field equivalent to MapML.js's
 * `Util._convertAndFormatPCRS(pcrsBounds, crs, projection)`
 * (`src/mapml/utils/Util.js`), so author code reading fields like
 * `extent.topLeft.pcrs.horizontal`, `extent.topLeft.gcrs.vertical`,
 * `extent.topLeft.tilematrix[3]`, `extent.zoom.maxZoom`, etc. is
 * portable across implementations.
 *
 * The `tcrs` and `tilematrix` arrays have one entry per zoom level in
 * the projection's `resolutions` table (25 entries for OSMTILE); the
 * `gcrs` and `pcrs` corners are single points, independent of zoom.
 */
export declare function formatPcrsExtent(pcrsBounds: PcrsBounds, projection: AnyProjection, zoomRange: MapmlExtent['zoom']): MapmlExtent;
/**
 * Convert a GCRS `[southWest, northEast]` pair to a normalised PCRS bbox
 * by projecting the two corners (MapML.js `Util.boundsToPCRSBounds`).
 */
export declare function gcrsCornersToPcrsBounds(southWest: readonly [number, number], northEast: readonly [number, number], projection?: AnyProjection): PcrsBounds;
/** The PCRS box of a {@link MapmlExtent} (its top-left and bottom-right). */
export declare function extentPcrsBounds(extent: MapmlExtent): PcrsBounds;
/** Union of two PCRS bboxes. */
export declare function unionPcrsBounds(a: PcrsBounds, b: PcrsBounds): PcrsBounds;
/**
 * True when two PCRS bboxes share any interior points. Matches
 * Leaflet's `L.Bounds.overlaps` semantic used by MapML.js's
 * `TemplatedTileLayer.isVisible()` \u2014 boxes that only touch along
 * an edge are *not* considered overlapping (strict inequality). Used
 * to decide whether a `<map-link>` template contributes at the current
 * map view.
 */
export declare function pcrsBoundsOverlap(a: PcrsBounds, b: PcrsBounds): boolean;
//# sourceMappingURL=crs.d.ts.map