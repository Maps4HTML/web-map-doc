import type { MapmlViewer } from '../elements/mapml-viewer';
/**
 * Debug overlay for `<mapml-viewer>`, ported from MapML.js's
 * `src/mapml/layers/DebugOverlay.js`.
 *
 * Three surfaces, toggled together:
 *
 *   1. **Bounding boxes** (the point of the overlay): for each on-screen
 *      (checked, non-disabled) `<map-layer>`, one GeoJSON rectangle per
 *      thing it draws ({@link MapLayer.drawnPcrsBounds}: each run of its
 *      own features or tiles, each templated link of its enabled
 *      extents), plus a grey union-of-all-of-them "total bounds" box and
 *      a projection-centre marker at `0,0`.
 *      Rebuilt on `mapml:layerschanged` and whenever a layer's
 *      `checked` / `disabled` flips; the boxes are static in
 *      geographic space so MapLibre reprojects them on pan/zoom for
 *      free (no `moveend` rebuild needed).
 *
 *   2. **Tile grid**: a self-drawn OSMTILE (256 px) grid — one
 *      positioned `<div>` per visible tile, labelled `col,row,zoom` —
 *      computed at the OSMTILE zoom MapLibre is actually rendering
 *      (the rounded MapML zoom; see {@link DebugOverlay.osmtileZoom}).
 *      MapLibre's built-in `showTileBoundaries` is deliberately
 *      avoided: it walks MapLibre's 512 px base-tile pyramid and
 *      labels tiles in that scheme, so it never agrees with the MapML
 *      OSMTILE tilematrix. Drawing our own grid from the same CRS
 *      helpers and the same zoom as the panel keeps the two
 *      consistent, like MapML.js's `DebugGrid`.
 *
 *   3. **Coordinate panel**: a `<table>` mounted inside the map
 *      container (below the controls) that echoes the pointer position
 *      in every MapML CRS, one row each, in MapML.js's order — tile
 *      `i,j`, tilematrix `col,row`, map `i,j`, tcrs `x,y`, pcrs
 *      `easting,northing`, gcrs `lon,lat` — updated on `mousemove`,
 *      matching MapML.js's `DebugPanel`.
 *
 * Reachable today only through the map context menu's "Toggle Debug
 * Mode" item (and its `D` shortcut).
 */
export declare class DebugOverlay {
    #private;
    constructor(viewer: MapmlViewer);
    get enabled(): boolean;
    enable(): void;
    disable(): void;
    toggle(): void;
}
//# sourceMappingURL=DebugOverlay.d.ts.map