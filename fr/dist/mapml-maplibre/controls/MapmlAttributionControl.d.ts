import * as maplibregl from 'maplibre-gl';
import type { Map as MapLibreMap } from 'maplibre-gl';
import type { Locale } from '../i18n/locale';
/**
 * Options for {@link MapmlAttributionControl}. Extends the subset of
 * MapLibre's `AttributionControlOptions` we use with a required
 * {@link Locale} so the control can render the localized
 * keyboard-shortcuts opener button + dialog.
 */
export interface MapmlAttributionControlOptions {
    compact?: boolean;
    customAttribution?: string | string[];
    locale: Locale;
}
/**
 * MapML-flavoured attribution control.
 *
 * Extends MapLibre's `AttributionControl` and overrides `_updateAttributions`
 * to:
 *
 *   1. Prepend a keyboard-shortcuts opener button, left-most in the
 *      expanded popover. Clicking it opens a modal `<dialog>` listing the
 *      pan/zoom/feature-navigation key bindings — mirrors MapML.js's
 *      `AttributionButton` `.shortcuts-dialog`.
 *
 *   2. Put the Maps for HTML Community Group prefix (icon + link) next,
 *      i.e. immediately right of the shortcuts button — MapML.js policy.
 *      MapLibre's stock control sorts attributions by length, which
 *      pushes our long HTML prefix to the right.
 *
 *   3. Preserve source insertion order for the rest. Sources are added
 *      to the map in `<map-layer>` DOM order, so this yields layer-order
 *      attribution. MapLibre's stock control length-sorts and does
 *      substring-dedup, both of which scramble that order.
 *
 *   4. Bypass MapLibre's `DOM.sanitize`, which strips `src` attributes
 *      containing `data:` URLs and thereby breaks the inlined W3C-CG
 *      badge (the icon renders as a broken image otherwise). Inputs are
 *      trusted: the prefix is a hardcoded constant in mapml-viewer.ts;
 *      `<map-link rel="license">` title/href values are escaped in
 *      map-link.ts's `formatLicenseLink`.
 *
 * All other behaviour (compact toggle, resize/drag reactivity, `<details>`
 * open state, ARIA wiring) is inherited unchanged from the base class.
 */
export declare class MapmlAttributionControl extends maplibregl.AttributionControl {
    #private;
    constructor(options: MapmlAttributionControlOptions);
    onAdd(map: MapLibreMap): HTMLElement;
    onRemove(): void;
    /**
     * Replace the set of standalone attribution strings (see
     * {@link #extraAttributions}) and re-render. Called by the viewer
     * whenever its layers, or one's `checked`, change.
     */
    setExtraAttributions(attributions: readonly string[]): void;
    _updateAttributions(): void;
}
//# sourceMappingURL=MapmlAttributionControl.d.ts.map