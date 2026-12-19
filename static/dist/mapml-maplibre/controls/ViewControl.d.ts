import type { IControl, Map as MapLibreMap } from 'maplibre-gl';
import type { MapmlViewer } from '../elements/mapml-viewer';
/**
 * `ViewControl` — cycles `<mapml-viewer>` between its presentation modes.
 *
 * Opt-in via `controlslist="view"` (default-off, like `search` /
 * `geolocation`). Rendered in the `top-right` well, immediately below the
 * LayerControl. A single button shows the current view's icon; activating
 * it advances to the next mode in the cycle `map → globe → perspective →
 * map` by assigning the viewer's live {@link MapmlViewer.view} setter.
 * Outside OSMTILE the cycle skips `globe`, which MapLibre draws in Web
 * Mercator only.
 *
 * The button stays in sync with programmatic / history-driven view changes
 * by listening for the viewer's `mapml:viewchanged` event.
 *
 * Icons: each state renders a `<span class="mapml-view-button-icon
 * mapml-view-icon-{map|globe|perspective}">`. The unicode glyphs below are
 * placeholders — override `.mapml-view-icon-*` with `background-image` (and
 * `font-size: 0`) in author CSS to drop in real icons.
 */
export declare class ViewControl implements IControl {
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
//# sourceMappingURL=ViewControl.d.ts.map