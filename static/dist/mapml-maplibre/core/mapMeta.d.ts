/**
 * Parsers for `<map-meta name>` content strings.
 *
 * MapML.js encodes `<map-meta>` content as a comma-separated list of
 * `key=value` pairs (whitespace tolerant). For `name="extent"`, the
 * recognised keys are of the form `top-left-<axis>` / `bottom-right-<axis>`
 * where `<axis>` names an axis in one of the four MapML coordinate
 * systems (GCRS `longitude`/`latitude`, PCRS `easting`/`northing`,
 * TCRS `x`/`y`, TILEMATRIX `column`/`row`). An optional `zoom=N` pins
 * a single zoom level and is *required* for TCRS / TILEMATRIX (the
 * mapping to projected space depends on the tile pyramid level).
 *
 * The parser dispatches on the axis of the first non-`zoom` key to
 * infer the CS, matching MapML.js's `Util.getBoundsFromMeta`. The
 * result is always PCRS bounds so downstream code (fitBounds, extent
 * envelope construction) can consume it uniformly, regardless of how
 * the author chose to encode the box.
 */
import { type AnyProjection, type PcrsBounds } from './crs';
/** Names that `<map-meta name>` may take, per MapML.js. */
export declare const MAP_META_NAMES: readonly ["projection", "extent", "cs", "zoom"];
export type MapMetaName = (typeof MAP_META_NAMES)[number];
export declare function isMapMetaName(value: string): value is MapMetaName;
/**
 * Split a `<map-meta content>` string into a plain key/value record.
 * Returns an empty object for null/empty input. Trims whitespace on both
 * sides of `=` and around items. Duplicate keys: last one wins.
 */
export declare function parseMetaContent(content: string | null): Record<string, string>;
/**
 * Result of {@link parseExtentMeta}: the author's `top-left` /
 * `bottom-right` corner pair already reprojected into PCRS meters, plus
 * the pinned `zoom` (if any).
 *
 * The parser resolves the source CS (GCRS / PCRS / TCRS / TILEMATRIX)
 * internally so callers never need to switch on it — matches upstream
 * `Util.getBoundsFromMeta`, which likewise returns PCRS.
 */
export interface ExtentMeta {
    /** PCRS bounds, normalised so `min.x < max.x` and `min.y < max.y`. */
    bounds: PcrsBounds;
    /** Optional pinned zoom (extract from `zoom=N` in the content string). */
    zoom?: number;
}
/**
 * Parse a `<map-meta name="extent">` content string into PCRS bounds.
 *
 * The CS is discovered at runtime from the first `top-left-<axis>` /
 * `bottom-right-<axis>` key encountered: `axisToCS(axis)` yields
 * `GCRS` / `PCRS` / `TCRS` / `TILEMATRIX`, `csToAxes(cs)` yields the
 * pair of expected key suffixes, and the four corners are read as
 * `top-left-<h>` / `top-left-<v>` / `bottom-right-<h>` /
 * `bottom-right-<v>`. All four must be present and numeric.
 *
 * `zoom=N` is optional for GCRS / PCRS and **required** for TCRS /
 * TILEMATRIX (the axis \u2192 PCRS mapping is zoom-dependent). An unknown
 * projection gives `null` (with no warning, since a viewer-level
 * projection mismatch will already be reported elsewhere).
 *
 * Returns `null` for malformed / incomplete input, unknown axes, or
 * TCRS/TILEMATRIX without `zoom`.
 */
export declare function parseExtentMeta(content: string | null, projection: AnyProjection): ExtentMeta | null;
/** Result of {@link parseZoomMeta}. */
export interface ZoomMeta {
    min: number;
    max: number;
    /** `value=V`, when given: the native zoom (MapML.js `getZoomBoundsFromMeta`). */
    value?: number;
}
/**
 * Parse a `<map-meta name="zoom">` content string of the form
 * `min=N,max=M[,value=V]`. Returns `null` if `min` or `max` is missing or
 * non-numeric.
 */
export declare function parseZoomMeta(content: string | null): ZoomMeta | null;
//# sourceMappingURL=mapMeta.d.ts.map