import type { IControl, Map as MapLibreMap } from 'maplibre-gl';
import type { MapmlViewer } from '../elements/mapml-viewer';
/**
 * `CompassControl` — shows a compass needle whose black end always points
 * north, and resets the map to north-up when activated.
 *
 * Opt-in via `controlslist="compass"` (default-off, like `view` / `static`).
 * Rendered in the `top-right` well, immediately below the {@link LayerControl}
 * and above the {@link ViewControl}. A single button renders a
 * `<span class="mapml-compass-button-icon">`; the needle span is rotated by
 * `-bearing` so its black end tracks true north as the map rotates (only
 * possible in `globe` / `perspective` views — `map` view stays north-up).
 *
 * The needle stays in sync with camera rotation by listening for the map's
 * `rotate` / `move` events and the viewer's `mapml:viewchanged` event.
 * Activating the button resets the camera to north-up via `resetNorth()`.
 *
 * Icons: authors can override `.mapml-compass-button-icon` with their own
 * `background-image`.
 */
export declare class CompassControl implements IControl {
    #private;
    constructor(viewer: MapmlViewer);
    getDefaultPosition(): 'top-right';
    /**
  
     * The control's element while it is on a map. The viewer shows and hides
  
     * it (MapML.js `_setControlsVisibility`); see `MapmlViewer#controlElement`.
  
     */
    get container(): HTMLElement | undefined;
    onAdd(map: MapLibreMap): HTMLDivElement;
    onRemove(): void;
}
//# sourceMappingURL=CompassControl.d.ts.map