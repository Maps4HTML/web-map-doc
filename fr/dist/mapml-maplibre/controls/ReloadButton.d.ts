import type { IControl, Map as MapLibreMap } from 'maplibre-gl';
import type { MapmlViewer } from '../elements/mapml-viewer';
/**
 * `ReloadButton` — MapML.js-style reload button.
 *
 * Visual contract: a single button in the top-left bearing the `↺` glyph
 * (matching MapML.js's `&#x021BA;`). Enabled whenever the viewer's
 * history ring is not parked at the initial entry (i.e. the user has
 * moved at least once and not yet rewound back to the start). Matches
 * MapML.js's rule of disabling Back/Reload together when `historyIndex`
 * hits 0. Clicking rewinds via {@link MapmlViewer.reload}, which empties
 * the ring back to the single initial entry.
 */
export declare class ReloadButton implements IControl {
    #private;
    constructor(viewer: MapmlViewer);
    getDefaultPosition(): 'top-left';
    /**
  
     * The control's element while it is on a map. The viewer shows and hides
  
     * it (MapML.js `_setControlsVisibility`); see `MapmlViewer#controlElement`.
  
     */
    get container(): HTMLElement | undefined;
    onAdd(_map: MapLibreMap): HTMLDivElement;
    onRemove(): void;
}
//# sourceMappingURL=ReloadButton.d.ts.map