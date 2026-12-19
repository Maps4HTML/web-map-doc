import type { IControl, Map as MapLibreMap } from 'maplibre-gl';
import type { MapmlViewer } from '../elements/mapml-viewer';
/**
 * `FeatureIndexControl` — top-right toggle button for the feature-index
 * accessibility overlay (the numbered "1..7" list of features overlapping
 * the map-centre reticle, ported in
 * {@link import('../renderer/FeatureIndexOverlay').FeatureIndexOverlay}).
 *
 * Opt-in via `controlslist="featureindex"` (default-off, like `view` /
 * `static`). Rendered in the `top-right` well, immediately below the
 * {@link StaticControl}. The icon is Material Symbols `campaign`
 * (megaphone), an inline SVG drawn in the button's `color`, crossed out
 * while the index is off.
 *
 * The button drives the viewer's public {@link MapmlViewer.featureIndex}
 * property (never the overlay internals), and re-renders on the viewer's
 * `mapml:featureindexchanged` event — mirroring how {@link StaticControl}
 * drives `viewer.static` and listens for `mapml:staticchanged`.
 *
 * When the user / UA preference `M.options.featureIndexOverlayOption` forces
 * the state (`'on'` / `'off'`), the button reflects that pressed state but
 * is `aria-disabled` (still focusable), and clicking is a no-op: an
 * accessibility preference can't be overridden from the map UI.
 */
export declare class FeatureIndexControl implements IControl {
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
//# sourceMappingURL=FeatureIndexControl.d.ts.map