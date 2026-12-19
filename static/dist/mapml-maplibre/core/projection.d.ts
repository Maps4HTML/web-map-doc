/** The built-in projections the viewer accepts. */
export declare const MAPML_PROJECTIONS: readonly ["OSMTILE", "WGS84", "CBMTILE", "APSTILE", "GLOBE"];
/** A built-in projection name, or the name of a custom projection. */
export type MapmlProjection = (typeof MAPML_PROJECTIONS)[number] | (string & {});
/** Whether `value` names a built-in projection or a defined custom one. */
export declare function isMapmlProjection(value: string): value is MapmlProjection;
/**
 * Resolves once `projection` names a defined projection; rejects after 5
 * seconds. Ports MapML.js's `whenProjectionDefined`, polling included.
 */
export declare function whenProjectionDefined(projection: string): Promise<void>;
/**
 * Whether `projection` is drawn in Web Mercator — the only projection
 * MapLibre's globe can draw (OSMTILE and its `GLOBE` alias).
 */
export declare function isWebMercatorProjection(projection: string): boolean;
//# sourceMappingURL=projection.d.ts.map