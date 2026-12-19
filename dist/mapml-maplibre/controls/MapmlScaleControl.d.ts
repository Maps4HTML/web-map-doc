import * as maplibregl from 'maplibre-gl';
import type { Map as MapLibreMap } from 'maplibre-gl';
import type { Locale } from '../i18n/locale';
export declare class MapmlScaleControl extends maplibregl.ScaleControl {
    #private;
    constructor(options: {
        unit: 'metric' | 'imperial';
        locale: Locale;
    });
    /**
     * Leaflet's `Control.Scale._update`, replacing MapLibre's centred
     * measurement. MapLibre's `onAdd` binds this to `move`.
     */
    _onMove: () => void;
    onAdd(map: MapLibreMap): HTMLElement;
    onRemove(): void;
}
/**
 * Produce a spoken-form scale description from MapLibre's ruler text
 * and pixel width. Reproduces the sentence shapes MapML.js's ScaleBar
 * builds (`"<paper distance> <scaleCentimetersTo> <ground distance>"` /
 * `"<paper distance> <scaleInchesTo> <ground distance>"`), with the unit
 * of the ground distance in words, so screen readers pronounce them.
 *
 * The paper-distance conversion mirrors MapML.js: `px / (devicePixelRatio * 96)`
 * inches, times 2.54 for centimeters. Values are rounded to one
 * decimal, matching the upstream tests.
 *
 * Exported for direct unit-testing (Playwright/Vitest can call it
 * without spinning up a map).
 */
export declare function formatScaleDescription(widthPx: number, rulerText: string, unit: 'metric' | 'imperial', locale: Locale): string;
//# sourceMappingURL=MapmlScaleControl.d.ts.map