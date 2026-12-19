import { type AnyProjection, type PcrsBounds } from './crs';
import type { MapInputDef } from './template';
/**
 * Derive a {@link PcrsBounds} from a set of `<map-input>` declarations
 * when they describe a valid pair of `type="location"` inputs \u2014 one
 * on a horizontal axis, one on a vertical axis, both in the *same*
 * coordinate system, both with numeric `min` and `max`. Returns `null`
 * when no such pair is found.
 *
 * Mixed-CS pairs (e.g. a `longitude` input plus a `row` input) are
 * rejected: the first location input's CS wins, and later inputs in a
 * different CS are ignored. Matches MapML.js's `<map-link>.getBounds()`
 * which locks to the first horizontal axis found.
 *
 * Zoom for `TILEMATRIX` / `TCRS` pairs is sourced from a sibling
 * `type="zoom"` input, preferring its `value` attribute, then `min`,
 * else `0`.
 *
 * Output is PCRS meters (in a normalised bbox); the caller then hands
 * it to {@link formatPcrsExtent} to build the multi-CRS envelope.
 */
export declare function inputsToPcrsBounds(inputs: readonly MapInputDef[], projection: AnyProjection): PcrsBounds | null;
/**
 * Extract a `{ minZoom, maxZoom }` zoom range from a `<map-input type="zoom">`
 * declaration, if present and complete. Returns `null` when no such
 * input exists or when either `min` or `max` is missing / non-numeric.
 *
 * The output uses MapML.js's field names (`minZoom` / `maxZoom`, not
 * `min` / `max`) so it can be passed directly into
 * {@link formatPcrsExtent}.
 */
export declare function inputsToZoomRange(inputs: readonly MapInputDef[]): {
    minZoom: number;
    maxZoom: number;
} | null;
//# sourceMappingURL=inputBounds.d.ts.map