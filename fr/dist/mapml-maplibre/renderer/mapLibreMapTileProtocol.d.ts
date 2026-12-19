import { type RegridContext } from './regrid';
/**
 * Shared plumbing for `<map-tile>` rendering. A contiguous run of
 * `<map-tile>` elements is rendered as a single MapLibre raster
 * source whose tiles are resolved on demand from author-supplied
 * `src` URLs rather than a URL template.
 *
 * MapML.js renders the same content with a Leaflet `GridLayer`
 * subclass (`MapTileLayer`) that keys tiles by `col:row:zoom` and
 * looks up the matching `<map-tile>` in `createTile`. MapLibre has
 * no per-tile DOM hook, so we bridge the gap with a protocol
 * handler: the raster source's tile template is
 * `mapmltile://<id>/{z}/{x}/{y}`, and MapLibre substitutes the
 * numeric `z`/`x`/`y` before invoking the handler. The handler looks
 * up the author `src` registered for that `<id, z/x/y>` and fetches
 * it. A coordinate with no registered `<map-tile>` returns an empty
 * tile (silent drop) — the sparse-grid analog of MapML.js's
 * `GridLayer` simply not creating a tile for a missing cell.
 *
 * The registry is module-scoped rather than instance-scoped because
 * `maplibregl.addProtocol` is a global registration — two
 * `<mapml-viewer>`s on the same page both talk to the same handler,
 * so their per-run entries live in the same table. Keys stay unique
 * because run ids come from a monotonic counter.
 *
 * The `<map-tile>` `col`/`row`/`zoom` are MapML's tile matrix:
 * MapLibre's quad tiles where MapML's levels halve (the handle re-keys
 * them by quad zoom), composed out of MapML's tiles otherwise
 * ({@link mapmlMapTileRegridRegistry}).
 */
/** Scheme name for the static-tile protocol handler. */
export declare const MAPML_MAP_TILE_PROTOCOL = "mapmltile";
/**
 * Per-run tile table: `"z/x/y"` → absolute `src` URL. One entry per
 * live {@link MapLibreMapTileRunHandle}, keyed by the handle's id.
 */
export declare const mapmlMapTileRegistry: Map<string, Map<string, string>>;
/**
 * Re-gridded runs (CBMTILE), keyed like {@link mapmlMapTileRegistry}.
 * Their tables stay keyed by the `<map-tile>`s' own `zoom/col/row`, and
 * each quad tile is composed out of the level on screen's tiles
 * (`regrid.ts`).
 */
export declare const mapmlMapTileRegridRegistry: Map<string, RegridContext>;
/** Build the registry sub-key MapLibre's `{z}/{x}/{y}` resolves to. */
export declare function mapTileKey(z: number, x: number, y: number): string;
/**
 * A 1×1 fully transparent PNG, returned for coordinates with no
 * authored `<map-tile>`. MapLibre's raster decoder needs a *valid,
 * decodable* image: a zero-length `ArrayBuffer` — or malformed PNG
 * bytes — reject in `createImageBitmap`, which leaves the tile's
 * `texture` undefined and then crashes MapLibre's raster draw on
 * `tile.texture.bind(...)`, freezing the whole render loop until the
 * next repaint. The tile-run raster source is intentionally left
 * unbounded (see {@link MapLibreMapTileRunHandle}), so MapLibre
 * requests every viewport cell at the natural zoom and may ask for
 * fringe cells the server didn't return — those must decode cleanly as
 * transparent instead of erroring.
 *
 * NB: this 1×1 PNG must decode to a fully transparent pixel
 * (RGBA 0,0,0,0). The base64 below is verified — its single pixel is
 * `[0,0,0,0]`. If you ever swap it, re-verify BOTH that it decodes via
 * `createImageBitmap` AND that the pixel is transparent: node has no
 * `createImageBitmap`, so unit tests can't catch a non-transparent (or
 * invalid) swap, but it paints as a solid tile in the browser.
 *
 * Exported so the sibling `mapmlmetatile://` handler
 * ({@link ./mapLibreMapmlTileProtocol}) can return the same blank cell
 * without re-deriving the base64.
 */
export declare const TRANSPARENT_TILE_PNG: Uint8Array<ArrayBuffer>;
/**
 * Fetch a single tile `src`, returning its bytes only if they are a
 * decodable raster image, else `null`. Never rejects: an aborted
 * request (MapLibre cancels tiles as the view moves), an HTTP error,
 * a network failure, or a non-image body all resolve to `null` so
 * callers can substitute a blank cell rather than crashing or spamming
 * the tile pipeline. Aborts are silent (they're normal); every other
 * miss logs once per `src` (see {@link warnOnceForTile}).
 *
 * Exported so the sibling `mapmlmetatile://` handler
 * ({@link ./mapLibreMapmlTileProtocol}) reuses the same image-sniffing
 * + warn-once fetch path when resolving a `<map-tile src>` nested
 * inside a fetched tile document.
 */
export declare function fetchTileImage(src: string, init: RequestInit): Promise<ArrayBuffer | null>;
/**
 * Decode raster tile bytes into an `ImageBitmap` so MapLibre uploads the
 * tile directly instead of running its own un-retried, unbounded decode.
 * See {@link MAX_CONCURRENT_TILE_DECODES}.
 *
 * `createImageBitmap` is unavailable under Vitest's `node` environment,
 * where we return the raw bytes (MapLibre accepts either an `ImageBitmap`
 * or an `ArrayBuffer`, and the browser-only decode is moot in unit tests).
 */
export declare function decodeTileImage(bytes: ArrayBuffer): Promise<ImageBitmap | ArrayBuffer>;
/**
 * A freshly decoded transparent-tile image for a blank cell. Decoded per
 * call (never shared) so MapLibre can safely close the `ImageBitmap` after
 * uploading it to a GPU texture. See {@link decodeTileImage}.
 */
export declare function decodeBlankTile(): Promise<ImageBitmap | ArrayBuffer>;
/**
 * Eagerly download a batch of tile `src` URLs so the on-demand
 * protocol handler can resolve them without a fresh network
 * round-trip. Called by the tile-run handle the moment its tiles are
 * registered — well before MapLibre's scheduler gets around to
 * requesting each cell — so the fetches run early and in parallel
 * instead of being gated one-at-a-time by MapLibre's tile queue.
 *
 * The warm-up result is authoritative: the handler consumes whatever
 * it produced (image bytes, or `null` → a blank cell) and does NOT
 * re-fetch. That keeps a mosaic to exactly one request per cell — GeoServer's
 * `mapmlfeatures` can emit `<map-tile>`s for cells it then refuses with
 * an HTTP 400, and a re-fetch would double every such failed request.
 * (MapLibre never sets `credentials` on this custom protocol, so there
 * is no credentialed retry to preserve.)
 */
export declare function prefetchMapTiles(srcs: Iterable<string>): void;
/**
 * Register the shared `mapmltile://` protocol handler on first use.
 * Idempotent — subsequent calls short-circuit. The handler parses
 * `mapmltile://<encoded-run-id>/<z>/<x>/<y>` URLs (MapLibre
 * substitutes `{z}`/`{x}`/`{y}` for us before invoking the handler),
 * looks up the author `src` registered for that run + coordinate, and
 * fetches it. Returns the response body as an ArrayBuffer so
 * MapLibre's raster tile decoder can consume it directly.
 */
export declare function ensureMapmlMapTileProtocol(): void;
//# sourceMappingURL=mapLibreMapTileProtocol.d.ts.map