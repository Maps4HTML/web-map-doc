import type { IControl, Map as MapLibreMap } from 'maplibre-gl';
import type { MapmlViewer } from '../elements/mapml-viewer';
/**
 * `StaticControl` — toggles the viewer's `static` attribute.
 *
 * Opt-in via `controlslist="static"` (default-off, like `search` /
 * `geolocation` / `view`). Rendered in the `top-right` well, immediately
 * below the {@link ViewControl}. A single toggle button flips the viewer's
 * live {@link MapmlViewer.static} setter; the attribute observer then runs
 * `#toggleStatic`, which enables/disables the MapLibre interaction handlers
 * and the zoom buttons.
 *
 * The button stays in sync with programmatic / attribute-driven changes by
 * listening for the viewer's `mapml:staticchanged` event, and reflects the
 * current state via `aria-pressed`.
 *
 * Icons: the button renders a `<span class="mapml-static-button-icon
 * mapml-static-icon-{on|off}">`, styled by `staticControl.css` with the
 * Material Symbols `lock` (on) / `lock_open` (off) icons. Authors can
 * override `.mapml-static-icon-*` with their own `background-image`.
 */
export declare class StaticControl implements IControl {
    #private;
    constructor(viewer: MapmlViewer);
    getDefaultPosition(): 'top-right';
    /**
  
     * The control's element while it is on a map. The viewer shows and hides
  
     * it (MapML.js `_setControlsVisibility`); see `MapmlViewer#controlElement`.
  
     */
    get container(): HTMLElement | undefined;
    onAdd(_map: MapLibreMap): HTMLDivElement;
    onRemove(): void;
}
//# sourceMappingURL=StaticControl.d.ts.map