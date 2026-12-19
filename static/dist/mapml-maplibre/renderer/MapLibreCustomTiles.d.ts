import type * as maplibregl from 'maplibre-gl';
import type { RendererLayer } from '../core/LayerGroup';
import type { CustomTileLayerOptions, MapRenderer } from './MapRenderer';
/**
 * `<map-link rel="tile">` without a `tref`: tiles drawn by the author.
 * Ported from MapML.js `TemplatedTileLayer.createTile`, which gives
 * every tile a `<div>` the author fills from the link's `tileloadstart`
 * event. MapLibre draws tiles with WebGL, so the `<div>`s live in a
 * container over the map's canvas, beneath its controls, laid out on
 * every frame from the tile matrix the way the debug grid is
 * (`DebugOverlay`): each tile's corners projected through MapLibre.
 *
 * A DOM layer can't sit between WebGL layers, so the custom tiles are
 * drawn above the map's other content. An invisible `background`
 * layer holds the handle's place in MapLibre's layer stack, so other
 * handles can still be moved above it. A tile is an axis-aligned box
 * only in a flat view; in a globe or tilted view nothing is drawn.
 */
export declare class MapLibreCustomTileHandle implements RendererLayer {
    #private;
    readonly id: string;
    readonly kind: "custom-tile";
    readonly topStackingId: string;
    constructor(map: maplibregl.Map, renderer: Pick<MapRenderer, 'getZoom' | 'getViewPcrsBounds'>, options: CustomTileLayerOptions);
    setVisible(visible: boolean): void;
    setOpacity(opacity: number): void;
    moveAbove(): void;
    remove(): void;
}
//# sourceMappingURL=MapLibreCustomTiles.d.ts.map