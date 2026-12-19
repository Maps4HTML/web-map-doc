/** A projection name these functions accept (see `crs.ts` `AnyProjection`). */
type Projection = string;
export interface QuadGrid {
    /** The MapML CRS name (GLOBE resolves to OSMTILE). */
    crs: string;
    /** Top-left of MapLibre tile 0/0/0, in CRS units. */
    origin: [number, number];
    /** Side of MapLibre tile 0/0/0, in CRS units. */
    extentAtZoom0: number;
    /** Whether every level halves the last. */
    pyramid: boolean;
    /** Whether MapML's tiles are MapLibre's: a pyramid, its square at the origin. */
    native: boolean;
    /** MapLibre quad tile zoom − MapML tile zoom, for a pyramid. */
    k: number;
    /** MapLibre zoom − MapML zoom, for a pyramid. */
    zoomOffset: number;
}
/** The MapLibre quad tile grid for a MapML CRS. */
export declare function quadGrid(projection: Projection): QuadGrid;
/**
 * MapLibre's quad tile zoom minus MapML's tile zoom (`k`) where MapML's
 * tiles are MapLibre's (OSMTILE and APSTILE 0, WGS84 1: quad tile
 * `(z + k)/x/y` is MapML tile `z/x/y`, same PCRS box), or `null` where
 * they aren't (CBMTILE, a TCRS with tiles left of or above its origin).
 */
export declare function tileZoomOffset(projection: Projection): number | null;
/** The MapLibre zoom that shows MapML zoom `z` at MapML.js's scale. */
export declare function toMapLibreZoom(projection: Projection, z: number): number;
/**
 * The whole MapML zoom level a fractional one is at — the zoom MapML.js
 * would report. Leaflet snaps to whole levels; MapLibre's zoom is
 * continuous, and MapLibre also raises it until the world fills the
 * viewport (a 600 px map at zoom 1 sits at 1.23), so zoom-range checks
 * and the reflected `zoom` use the level below. The tolerance keeps a
 * computed 2.9999999998 at 3.
 */
export declare function wholeMapmlZoom(zoom: number): number;
/** The CRS units per pixel MapLibre draws at its zoom `m`. */
export declare function mapLibreResolution(projection: Projection, m: number): number;
/**
 * The uniform MapLibre `zoomSnap` that lands on whole MapML levels, or 0
 * when none does. Leaflet's default `zoomSnap: 1` keeps MapML.js on whole
 * levels; where MapML zoom = MapLibre zoom + an integer (OSMTILE,
 * WGS84, APSTILE) MapLibre's own `zoomSnap: 1` does the same. CBMTILE's
 * levels are cartographic scales, unevenly spaced on MapLibre's scale,
 * so it is snapped through {@link snapMapLibreZoom} instead.
 */
export declare function mapLibreZoomSnap(projection: Projection): number;
/** Whether MapLibre zoom `m` shows a whole MapML level. */
export declare function isWholeMapmlLevel(projection: Projection, m: number): boolean;
/**
 * MapLibre zoom `m` moved onto a whole MapML level — the zoom Leaflet's
 * `zoomSnap: 1` would land on. With no `direction` the nearest level
 * (`_limitZoom`); a positive one snaps up and a negative one down, as
 * MapLibre's `evaluateZoomSnap` does for a zoom-in / zoom-out
 * (`fitBounds` snaps down so the bounds fit, as Leaflet's
 * `getBoundsZoom`).
 */
export declare function snapMapLibreZoom(projection: Projection, m: number, direction?: number): number;
/** The MapML zoom shown at MapLibre zoom `m` (fractional between levels). */
export declare function toMapmlZoom(projection: Projection, m: number): number;
/**
 * MapLibre globe zoom `m` at latitude `lat` → the zoom a flat MapLibre
 * map shows the same MapML level at (see above).
 */
export declare function globeToFlatZoom(m: number, lat: number): number;
/** The inverse of {@link globeToFlatZoom}: flat zoom `f` → globe zoom at `lat`. */
export declare function flatToGlobeZoom(f: number, lat: number): number;
export {};
//# sourceMappingURL=zoomScale.d.ts.map