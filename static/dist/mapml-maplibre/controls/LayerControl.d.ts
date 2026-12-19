import type { IControl, Map as MapLibreMap } from 'maplibre-gl';
import type { MapmlViewer } from '../elements/mapml-viewer';
/**
 * `LayerControl` — MapML.js-style layer toggle panel.
 *
 * Visual contract (matches MapML.js to the degree feasible):
 *   - Collapsed pill in the top-right showing the Leaflet-style "stack of
 *     three rectangles" layers icon.
 *   - Expanded panel lists each `<map-layer>` from the owning viewer.
 *     The DOM for each item is produced by `MapLayer.getLayerControlHTML()`
 *     (which in turn calls `MapExtent.getLayerControlHTML()` for sublayers),
 *     so the markup matches the structure produced by MapML.js's
 *     `createLayerControlForLayer.js` / `createLayerControlForExtent.js`.
 *   - Auto-collapses on map movestart (matches MapML.js behaviour).
 *
 * Class names mirror MapML.js / Leaflet (`mapml-layer-control`,
 * `leaflet-control-layers`, `leaflet-control-layers-expanded`,
 * `leaflet-control-layers-toggle`, `leaflet-control-layers-list`,
 * `leaflet-control-layers-selector`) so existing CSS can still target them.
 */
export declare class LayerControl implements IControl {
    #private;
    constructor(viewer: MapmlViewer);
    getDefaultPosition(): 'top-right';
    /**
  
     * The control's element while it is on a map. The viewer shows and hides
  
     * it (MapML.js `_setControlsVisibility`); see `MapmlViewer#controlElement`.
  
     */
    /**
  
     * True while there is no layer to list (`<map-layer hidden>` is not listed).
  
     * An empty layer control stays hidden even when `controls` is on, as in
  
     * MapML.js `_showControls`.
  
     */
    isEmpty(): boolean;
    get container(): HTMLElement | undefined;
    onAdd(map: MapLibreMap): HTMLDivElement;
    onRemove(): void;
}
//# sourceMappingURL=LayerControl.d.ts.map