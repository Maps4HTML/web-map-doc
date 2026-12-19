import type { MapLayer } from '../elements/map-layer';
import type { MapmlViewer } from '../elements/mapml-viewer';
/**
 * Baked link data lifted from a `<map-a>` wrapper around a shape
 * inside a `<map-feature>`'s `<map-geometry>`. Rides along in the
 * emitted GeoJSON feature's `properties` so click / keyboard
 * activation paths can dispatch without a DOM crawl.
 */
export interface FeatureLinkProperties {
    /** Absolute or relative URL from the `<map-a href>` attribute. */
    linkHref: string;
    /** `_self` / `_blank` / `_parent` / `_top` — MapML.js parity. */
    linkTarget?: string;
    /** MIME type hint — e.g. `text/html`, `text/mapml`, `application/geo+json`. */
    linkType?: string;
    /** `<map-a inplace>` was present. */
    linkInplace?: boolean;
    /** The link has been followed (MapML.js path.js `link.visited`). */
    linkVisited?: boolean;
}
/**
 * Mark the `<map-a>`s of a feature that link to `href` as followed, so
 * the feature is drawn in the visited link colour (MapML.js path.js sets
 * `link.visited` and strokes the link's path `#6c00a2`). Returns whether
 * any was newly marked, i.e. whether the feature needs drawing again.
 */
export declare function markLinkVisited(featureEl: Element, href: string): boolean;
/**
 * Read the link properties baked into a GeoJSON feature's
 * `properties` object. Returns `null` when the properties don't
 * carry a `linkHref` (typical for a plain `<map-feature>` with no
 * `<map-a>` wrapper). Otherwise returns a normalised
 * {@link FeatureLinkProperties} object suitable for
 * {@link handleFeatureLink}.
 */
export declare function readFeatureLink(properties: Record<string, unknown> | null | undefined): FeatureLinkProperties | null;
/**
 * The {@link FeatureLinkProperties} of a `<map-a>` element (MapML.js
 * path.js `_convertWrappers`), or `null` when it has no `href`.
 */
export declare function featureLinkFromElement(a: Element | null): FeatureLinkProperties | null;
/**
 * Port of MapML.js's `Util._handleLink` (see
 * `../MapML.js/src/mapml/utils/Util.js`). Follows a `<map-a>` feature
 * link according to its `href` + `target` + `type` + `inplace`:
 *
 *   - `type="text/html"`: any target but `_blank` behaves as `_top`
 *     (`window.location.href = url`); `_blank` opens a new window.
 *   - Otherwise an `href` containing `#` carries a `#zoom,lon,lat`
 *     location to go to; when nothing precedes the `#` the link only
 *     pans + zooms (unless `inplace`), and an `href` starting with `/`,
 *     `.` or `#` targets `_self`.
 *   - A new `<map-layer src=… checked>` is appended (`_blank`), replaces
 *     every layer (`_parent`) or replaces the owning layer (`_self` and
 *     anything else, keeping its opacity).
 *
 * Unless the link is `inplace`, once the new layer is ready (and, if it
 * has changed the map's projection, the change has finished or 5 s have
 * passed) the map zooms to the hash location, or else to the new layer;
 * then focus returns to the map.
 *
 * `owningLayer` is the `<map-layer>` holding the linked feature (MapML.js
 * passes its Leaflet layer).
 */
export declare function handleFeatureLink(viewer: MapmlViewer, owningLayer: MapLayer | null, link: FeatureLinkProperties): void;
//# sourceMappingURL=featureLinks.d.ts.map