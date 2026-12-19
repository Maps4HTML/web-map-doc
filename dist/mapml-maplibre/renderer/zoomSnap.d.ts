/**
 * Keep a MapLibre map on whole MapML zoom levels, as Leaflet's default
 * `zoomSnap: 1` keeps MapML.js: zoom buttons, keys, double-click, the
 * wheel, pinch and `fitBounds` all land on a level of the viewer's
 * projection.
 *
 * Where a MapML level is a whole MapLibre zoom (OSMTILE, WGS84, APSTILE
 * on a flat map; see `core/zoomScale.ts` {@link mapLibreZoomSnap}) the
 * map uses MapLibre's own `zoomSnap: 1`, which snaps every camera method
 * and gesture handler. Elsewhere — CBMTILE, whose levels are
 * cartographic scales unevenly spaced on MapLibre's scale, and a globe,
 * whose MapML zoom depends on the latitude (`globeToFlatZoom`) — the
 * map's camera methods are wrapped to snap through the {@link ZoomScale}
 * instead: `jumpTo` / `easeTo` / `flyTo` to the nearest level and
 * `cameraForBounds` (so `fitBounds`) down a level.
 *
 * The wheel's target is snapped here in every case, to the next level in
 * the wheel's direction, as Leaflet's scroll-wheel zoom (and MapLibre's,
 * under `zoomSnap`) does. MapLibre's own snap measures the direction from
 * the level nearest the current zoom, so at a minimum that isn't a whole
 * level (a map taller than the world at zoom 0) a zoom-out read as a
 * zoom-in.
 *
 * A gesture that ends between levels without going through a camera
 * method — a pinch released without inertia, a trackpad, or a pan across
 * the globe's blend into flat Mercator — settles on a level after its
 * `zoomend`: the nearest, as Leaflet's touch zoom does on `touchend`, or
 * the next one in the wheel's direction. Until that settling animation
 * starts, {@link ZoomSnap.isSettling} is true, so the viewer can leave
 * the in-between view out of its history.
 *
 * `zoomIn` / `zoomOut` step one level from the level the map is zooming
 * to, so repeated clicks of a zoom button add up as they do in Leaflet.
 */
import type * as maplibregl from 'maplibre-gl';
/** How the map's zoom reads as a MapML zoom (the renderer's conversions). */
export interface ZoomScale {
    /** MapLibre zoom `m` → MapML zoom, with the centre at `lat` (default: the map's). */
    toMapml(m: number, lat?: number): number;
    /** MapML zoom `z` → MapLibre zoom, with the centre at `lat` (default: the map's). */
    toNative(z: number, lat?: number): number;
    /** The map's zoom range, as MapML zooms. */
    range(): {
        min: number;
        max: number;
    };
    /**
     * The lowest MapLibre zoom the map can be at where it is: MapLibre
     * raises a flat map's until the world fills the viewport.
     */
    minNative(): number;
    /** Whether MapLibre's own `zoomSnap: 1` lands on whole MapML levels. */
    uniform(): boolean;
}
export interface ZoomSnap {
    /** True from a between-levels `zoomend` until its settling animation starts. */
    isSettling(): boolean;
    /**
     * Re-read {@link ZoomScale.uniform} after a projection or view change.
     * The listeners stay where they are, so they still run first.
     */
    update(): void;
    destroy(): void;
}
/**
 * Snap `map` to whole MapML levels. Call right after the map is
 * constructed with `zoomSnap: scale.uniform() ? 1 : 0`, before any other
 * `zoomend` listener is added, so {@link ZoomSnap.isSettling} is current
 * when the others run.
 */
export declare function installZoomSnap(map: maplibregl.Map, scale: ZoomScale): ZoomSnap;
//# sourceMappingURL=zoomSnap.d.ts.map