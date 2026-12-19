import * as maplibregl from 'maplibre-gl';
import type { Locale } from '../i18n/locale';
export declare class MapmlGeolocateControl extends maplibregl.GeolocateControl {
    #private;
    /**
     * @param toNativeZoom - the MapLibre zoom of a MapML zoom at a latitude,
     *   for the zoom MapML.js fits the location at (`LOCATE_MAX_ZOOM`).
     */
    constructor(options: maplibregl.GeolocateControlOptions, locale: Locale, toNativeZoom: (zoom: number, lat: number) => number);
    onAdd(map: maplibregl.Map): HTMLElement;
    onRemove(): void;
    /**
     * Turn location tracking off, whatever state it is in. Ports MapML.js's
     * `GeolocationButton.stop()` (leaflet.locatecontrol's `stop`), which
     * `<mapml-viewer>.locate()` calls first so a one-shot fix isn't fought
     * by the tracking watch. MapLibre's `trigger()` turns tracking off from
     * every state but BACKGROUND (panned away), where it re-locks onto the
     * user and moves the camera instead; MapML.js's stop never moves the
     * camera, so BACKGROUND is first relabelled ACTIVE_LOCK, from which
     * `trigger()` turns tracking off.
     */
    stop(): void;
    /**
     * Start or stop locating, then focus the map: MapML.js's GeolocationButton
     * focuses the map after start/stop so that the feature index overlay is
     * displayed. Panned away from the location (BACKGROUND), MapLibre always
     * goes back to it; MapML.js (leaflet.locatecontrol's default
     * `clickBehavior`) does so only when the location is off the map, and
     * otherwise stops, as it does while following.
     */
    trigger(): boolean;
}
//# sourceMappingURL=MapmlGeolocateControl.d.ts.map