/**
 * Serialiser + paste helpers for the map-level context menu's
 * `Copy \u2192 Map / Extent / Location` submenu and its `Paste` item.
 *
 * Behaviour and output shape mirror MapML.js's
 * `src/mapml/handlers/ContextMenu.js` (`_copyMapML`, `_copyExtent`,
 * `_copyLocation` + its `_copyGCRS` / `_copyPCRS` / `_copyTCRS` /
 * `_copyTileMatrix` / `_copyMap` / `_copyTile` family) and its
 * `_paste` + `Util._pasteLayer` pair, so pages copied out of one
 * implementation can round-trip through the clipboard into the other.
 *
 * The PCRS / TCRS / TILEMATRIX branches use the projection transforms
 * from {@link src/core/crs.ts}, matching MapML.js's `_map.project` /
 * `crs.transformation.untransform` output in every MapML projection.
 */
import type { MapmlViewer } from '../elements/mapml-viewer';
import type { Locale } from '../i18n/locale';
/**
 * Serialize the viewer as a fresh MapML document body.
 *
 * As MapML.js, without the scaffolding the implementation put in the
 * viewer's light DOM: `<map is="web-map">`'s `<div class="mapml-web-map">`
 * shadow host (MapML.js also strips the `<style>`s that came with its own).
 * Everything else the renderer adds lives in the shadow root.
 */
export declare function copyMapMLDocument(viewer: MapmlViewer): string;
/**
 * Serialize the current viewer view as a `<map-meta name="extent">`
 * element in the requested coordinate system.
 *
 * `cs` matches MapML.js's `defExtCS` values (case-insensitive):
 * `'pcrs'` (default), `'gcrs'`, `'tcrs'`, `'tilematrix'`. Unknown
 * values fall back to `'pcrs'` with a console warning \u2014 same as
 * MapML.js.
 */
export declare function copyExtentMeta(viewer: MapmlViewer, cs: string): string;
/** A single geographic point the user right-clicked. */
export interface CopyLocationPoint {
    /** Geographic WGS84, degrees. */
    lng: number;
    lat: number;
    /** Canvas-relative pixel position of the click, matching MapML.js's `containerPoint`. */
    containerPoint: {
        x: number;
        y: number;
    };
}
/**
 * Serialize a single geographic point as a `<map-feature>` snippet in
 * the requested coordinate system.
 *
 * `cs` matches MapML.js's `defLocCS` values (case-insensitive):
 * `'gcrs'` (default), `'pcrs'`, `'tcrs'`, `'tilematrix'`, `'tile'`,
 * `'map'`. Unknown values fall back to `'gcrs'` with a console warning.
 *
 * For `'tilematrix'` / `'tile'` / `'map'` the output labels the
 * caption as `(not implemented yet)` and stores the click as GCRS
 * inside the `<map-geometry cs="gcrs">` \u2014 exactly matching
 * MapML.js's placeholder output for those coordinate systems.
 */
export declare function copyLocationFeature(viewer: MapmlViewer, point: CopyLocationPoint, cs: string): string;
/**
 * Write `text` to the clipboard using the async Clipboard API.
 *
 * Rejects silently (with a `console.warn`) when the API is unavailable
 * (insecure context, headless without permissions, etc.) so context
 * menu callers stay side-effect-free on failure. Playwright tests opt
 * in via the browser-context `clipboard-read` / `clipboard-write`
 * permissions.
 */
export declare function writeToClipboard(text: string): Promise<void>;
/**
 * Consume the clipboard's current text and inject it into `viewer`
 * following MapML.js's `Util._pasteLayer` shape.
 *
 * Supported inputs (order matters \u2014 first match wins):
 *   1. `<map-layer>\u2026</map-layer>` (comments allowed inside) \u2192
 *      appended verbatim.
 *   2. `<map-feature>\u2026</map-feature>` \u2192 wrapped in a
 *      `<map-layer label="{locale.dfPastedLayer}" checked>` and
 *      appended. A `<map-meta name="projection">` inside the layer
 *      records the projection at paste time (matches MapML.js).
 *   3. Absolute URL \u2192 `fetch`ed and content-type-sniffed:
 *      `application/json` / `application/geo+json` (or a
 *      `.json` / `.geojson` extension when the header is missing
 *      or generic) route through {@link MapmlViewer.geojson2mapml};
 *      anything else appends `<map-layer src="{url}"
 *      label="{locale.dfLayer}" checked>` and lets the remote-layer
 *      pipeline drive the load. Mirrors MapML.js's
 *      `Util._pasteLayer` fetch-then-branch.
 *   4. GeoJSON JSON text (Feature / FeatureCollection / Geometry)
 *      \u2192 handed to {@link MapmlViewer.geojson2mapml}, which
 *      builds and appends a `<map-layer>` containing one
 *      `<map-feature>` per input feature. Uses the viewer's own
 *      projection.
 *
 * Async so callers can `await` the paste before assertions.
 */
export declare function pasteToViewer(viewer: MapmlViewer, raw: string, locale: Locale): Promise<void>;
//# sourceMappingURL=contextMenuCopyPaste.d.ts.map