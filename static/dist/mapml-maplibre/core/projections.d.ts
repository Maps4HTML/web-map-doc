/** The CRS names MapML defines. `GLOBE` is a deprecated alias of OSMTILE. */
export declare const MAPML_CRS_NAMES: readonly ["OSMTILE", "WGS84", "CBMTILE", "APSTILE"];
export type MapmlCrsName = (typeof MAPML_CRS_NAMES)[number];
/** A PCRS bounding box, `{ min: [x, y], max: [x, y] }`. */
export interface Bounds {
    min: [number, number];
    max: [number, number];
}
interface Axis<T> {
    readonly name: string;
    readonly min: number;
    readonly max: T;
}
interface AxisPairDef<T> {
    readonly horizontal: Axis<T>;
    readonly vertical: Axis<T>;
}
/** MapML.js's `M[projection].options.crs`: the axes of each coordinate system. */
export interface CrsAxes {
    /** Tiled CRS pixels at a zoom: `x`, `y`; maxima depend on the zoom. */
    readonly tcrs: AxisPairDef<(zoom: number) => number> & {
        bounds(zoom: number): Bounds;
    };
    /** Projected CRS: `easting`, `northing`. */
    readonly pcrs: AxisPairDef<number> & {
        readonly bounds: Bounds;
    };
    /** Geographic CRS: `longitude`, `latitude`. */
    readonly gcrs: AxisPairDef<number> & {
        readonly bounds: Bounds;
    };
    /** Map viewport pixels: `i`, `j`; maxima are the map's size. */
    readonly map: AxisPairDef<(size: [number, number]) => number>;
    /** Pixels within a tile: `i`, `j`. */
    readonly tile: AxisPairDef<number> & {
        readonly bounds: Bounds;
    };
    /** Tile column / row at a zoom; maxima depend on the zoom. */
    readonly tilematrix: AxisPairDef<(zoom: number) => number> & {
        bounds(zoom: number): Bounds;
    };
}
/**
 * A MapML tiled CRS: the `Proj.CRS` / `CRS.EPSG3857` instance MapML.js
 * keeps as `M[projection]`, with its `options` flattened onto it.
 */
export interface TiledCrs {
    /** MapML name, e.g. `CBMTILE`. */
    readonly name: string;
    /** EPSG code (or, for a custom projection, its name). */
    readonly code: string;
    /** proj4 definition string. */
    readonly proj4: string;
    /** PCRS of TCRS pixel (0, 0): the top-left corner of the tile matrix. */
    readonly origin: readonly [number, number];
    /** The PCRS extent of the tile matrix. */
    readonly bounds: Bounds;
    /** PCRS units per pixel, one per zoom level. */
    readonly resolutions: readonly number[];
    readonly tileSize: number;
    readonly crs: CrsAxes;
    /** `[lon, lat]` → PCRS `[x, y]`. */
    project(lon: number, lat: number): [number, number];
    /** PCRS `[x, y]` → `[lon, lat]`; positions without one come back as 0. */
    unproject(x: number, y: number): [number, number];
    /** Pixels per PCRS unit at a (possibly fractional) zoom. */
    scale(zoom: number): number;
    /** The (possibly fractional) zoom of a scale; ±Infinity outside the table. */
    zoom(scale: number): number;
    /** PCRS → TCRS pixels at `scale`. */
    transform(x: number, y: number, scale: number): [number, number];
    /** TCRS pixels at `scale` → PCRS. */
    untransform(x: number, y: number, scale: number): [number, number];
}
/** M.TILE_SIZE */
export declare const TILE_SIZE = 256;
export interface TiledCrsDefinition {
    name: string;
    code: string;
    proj4: string;
    origin: [number, number];
    bounds: Bounds;
    resolutions: readonly number[];
    tileSize?: number;
    /** EPSG area of use; derived from `bounds` when omitted. */
    gcrsRange?: {
        lon: [number, number];
        lat: [number, number];
    };
    /** The PCRS box whose corners, unprojected, give the gcrs range; `bounds` when omitted. */
    gcrsFrom?: () => Bounds;
}
/**
 * A `Proj.CRS`: proj4 for `project` / `unproject`, and the transformation
 * `(1, -origin.x, -1, origin.y)` scaled by `1 / resolutions[zoom]`.
 */
export declare function createTiledCrs(def: TiledCrsDefinition): TiledCrs;
/**
 * Web Mercator's valid latitude limit, degrees; beyond it the projection
 * runs to infinity, so latitudes are clamped before projecting.
 */
export declare const MAX_MERCATOR_LATITUDE = 85.05112878;
/**
 * `M[projection]`: the tiled CRS of a MapML projection name. `GLOBE` (the
 * port's deprecated alias) is OSMTILE. Unknown names give `undefined`.
 */
export declare function getTiledCrs(projection: string): TiledCrs | undefined;
/** Whether `name` names a projection defined with {@link defineCustomTiledCrs}. */
export declare function isCustomProjection(name: string): boolean;
/**
 * Define a custom TCRS from MapML.js's JSON template (`projection`,
 * `proj4string`, `origin`, `resolutions`, `bounds`, optional `tilesize`)
 * and return its name. Ports MapML.js `defineCustomProjection`
 * (`src/mapml-viewer.js`): the same errors, and a name already defined
 * (in any case) returns that name in upper case without redefining it.
 * As in MapML.js, the gcrs axes' range is the OSMTILE bounds unprojected
 * in the custom CRS.
 */
export declare function defineCustomTiledCrs(jsonTemplate: string): string;
/** {@link getTiledCrs}, falling back to OSMTILE (`M.FALLBACK_PROJECTION`). */
export declare function tiledCrs(projection: string): TiledCrs;
/**
 * The zoom level of `to` whose scale is nearest that of `from` at `zoom`,
 * so that a projection change keeps the scale rather than the zoom number
 * (which means a different scale in each CRS). Nearest is by ratio of the
 * resolutions in metres per pixel (scale is multiplicative), the coarser
 * level on a tie; a degree of a geographic CRS counts as 2π·6378137/360 m,
 * as OpenLayers' EPSG:4326 does. Ports MapML.js `Util.nearestScaleZoom`.
 */
export declare function nearestScaleZoom(from: string, zoom: number, to: string): number;
export {};
//# sourceMappingURL=projections.d.ts.map