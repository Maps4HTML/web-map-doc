export declare const MAPML_VIEWS: readonly ["map", "globe", "perspective"];
export type MapmlView = (typeof MAPML_VIEWS)[number];
export declare function isMapmlView(value: string): value is MapmlView;
/** MapLibre's own projection identifiers (a `view` resolves to one of these). */
export type MapLibreProjectionType = 'mercator' | 'globe' | 'vertical-perspective';
export interface ViewProfile {
    /** MapLibre projection to hand to `map.setProjection({ type })`. */
    projection: MapLibreProjectionType;
    /** Whether interactive rotation + tilt (drag-rotate / touch-pitch) is enabled. */
    allowTilt: boolean;
    /** Pitch (deg) applied when the author gives no explicit `pitch`. */
    defaultPitch: number;
}
/** Resolve a {@link MapmlView} to its concrete MapLibre projection + camera profile. */
export declare function viewProfile(view: MapmlView): ViewProfile;
/** Whether `view` can be drawn in `projection` (`globe` needs Web Mercator). */
export declare function isViewAvailable(view: MapmlView, projection: string): boolean;
/**
 * The next view in the cycle `map → globe → perspective → map`, skipping
 * the views `projection` can't draw (`map → perspective → map` outside
 * OSMTILE).
 */
export declare function nextView(view: MapmlView, projection?: string): MapmlView;
//# sourceMappingURL=view.d.ts.map