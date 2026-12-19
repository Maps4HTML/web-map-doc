/**
 * MapLibre's projection type for a MapML CRS: `mercator`, or the name it
 * is registered under: its EPSG code, or for a custom projection (whose
 * name MapML forbids a colon in, which MapLibre requires) `mapml:` and
 * its name.
 */
export declare function mapLibreProjectionName(projection: string): string;
/**
 * Register a MapML CRS with MapLibre (idempotent) and return its MapLibre
 * projection name. OSMTILE needs no registration.
 */
export declare function ensureMapLibreProjection(projection: string): string;
/**
 * Resolves when a map in `projection` can load sources: immediately for
 * OSMTILE, after the workers' projection handler has loaded otherwise.
 */
export declare function whenProjectionReady(projection: string): Promise<void>;
//# sourceMappingURL=maplibreProjection.d.ts.map