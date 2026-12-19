/**
 * MapML-flavoured search control.
 *
 * Ports MapML.js's `SearchButton` (`src/mapml/control/SearchButton.js`)
 * to a MapLibre `IControl`. When the viewer opts in via
 * `controlslist="search"`, a 44×44 magnifier button is installed at
 * `top-left`. Clicking (or `Enter`-activating) it slides in a 250px-
 * wide search panel from the left edge of the map container, with an
 * input, a scrollable results list, and a close button.
 *
 * ## What Phase 2 covers
 *  - The button + panel scaffolding, `open` / `close`, `Escape`
 *    handling.
 *  - Default GeoJSON search: `Enter` in the input dispatches a fetch
 *    to every `map-link[rel="search"]` under a *checked* `<map-layer>`
 *    substituting `{searchTerms}` in the link's `tref`; the first
 *    feature of the first response drives navigation (bbox →
 *    `map.fitBounds`, point → `map.flyTo`), and all features render
 *    as clickable result buttons.
 *  - Clicking a result re-issues a search with the result's formatted
 *    name — matches MapML.js's `_selectResult` behaviour.
 *  - Arrow-key navigation within the results list.
 *
 * ## What Phase 2 explicitly does NOT cover (added in later phases)
 *  - Suggestions typeahead (`rel="suggestions"`, debounce, IME) — Phase 3.
 *  - Enable/disable state driven by a MutationObserver — Phase 4.
 *  - Cancelable `mapsearch` / `mapsuggestions` custom events — Phase 5.
 *
 * ## Panel host
 * The panel is appended to `map.getContainer()` so it slides over the
 * map area (matching MapML.js). Because the map container lives inside
 * the viewer's shadow root, the `.mapml-search-*` CSS injected there
 * (see [searchControl.css.ts](./searchControl.css)) styles it correctly.
 */
import type { IControl, Map as MapLibreMap } from 'maplibre-gl';
import type { MapmlViewer } from '../elements/mapml-viewer';
/**
 * Author-facing item shape consumed by `event.detail.setResults(items)`
 * on the `mapsearch` / `mapsuggestions` custom events. Ports the
 * `_setResults` item contract from MapML.js's `SearchButton.js`:
 *
 *   - `text` (required): display string.
 *   - `value`: if present, clicking the item refines the search by
 *     re-running the search pipeline with `value` as the query.
 *   - `lat` / `lng`: if `value` is absent, clicking navigates the map
 *     to the point at zoom 14.
 *   - `bbox` (`[west, south, east, north]`): if present, clicking
 *     drives `fitBounds` and supersedes `lat` / `lng`.
 */
export interface SearchResultItem {
    readonly text: string;
    readonly value?: string;
    readonly lat?: number;
    readonly lng?: number;
    readonly bbox?: readonly [number, number, number, number];
}
export declare class MapmlSearchControl implements IControl {
    #private;
    constructor(viewer: MapmlViewer);
    getDefaultPosition(): 'top-left';
    /**
  
     * The control's element while it is on a map. The viewer shows and hides
  
     * it (MapML.js `_setControlsVisibility`); see `MapmlViewer#controlElement`.
  
     */
    get container(): HTMLElement | undefined;
    onAdd(map: MapLibreMap): HTMLDivElement;
    onRemove(): void;
}
//# sourceMappingURL=MapmlSearchControl.d.ts.map