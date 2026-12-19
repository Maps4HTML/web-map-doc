import { MapFeature } from './map-feature';
import { MapLayer } from './map-layer';
import type { MapmlViewer } from './mapml-viewer';
/**
 * `<map-a>` — hyperlink wrapper around a `<map-feature>`'s geometry
 * (or a shape inside a `<map-geometrycollection>`).
 *
 * MapML.js parity: `HTMLAnchorElement` in `../MapML.js/src/map-a.js`.
 * The upstream element is essentially a stub — attribute plumbing
 * only, with all click / navigate behaviour driven by the
 * `<map-feature>`'s rendered path. This port follows the same shape:
 *
 *   - Attribute reflection: `href` / `target` / `type` / `inplace`.
 *   - No rendering of its own — recognition happens when the owning
 *     `<map-feature>.toGeoJsonFeatures()` walks its `<map-geometry>`
 *     subtree, sees any `<map-a>` wrappers around a shape, and bakes
 *     `linkHref` / `linkTarget` / `linkType` / `linkInplace` into the
 *     emitted GeoJSON feature `properties`.
 *   - Mutating any observed attribute nudges the owning `<map-layer>`
 *     to rebuild its aggregated GeoJSON source so the baked link
 *     data stays in sync with authoring changes (same shape as
 *     `<map-feature>`'s own attribute observer).
 *
 * Click / keyboard-Enter dispatch on features carrying link data
 * lives in {@link import('../core/featureLinks').handleFeatureLink}
 * (routed from the renderer's feature-click handler and from
 * {@link FeatureFocusIndex}'s Enter/Space key handler). See that
 * module for the MapML.js `Util._handleLink` port.
 *
 * Sub-part links — a `<map-a>` run inside `<map-coordinates>`, or a
 * `<map-a>` around one member of a `<map-geometrycollection>` — are
 * focus stops and links of their own, as their own SVG paths are in
 * MapML.js (see {@link import('../core/feature').featureIndexStops}).
 *
 * A linked feature is stroked in MapML.js's link colours, `#0000EE`
 * and `#6c00a2` once followed (`linkVisited`, from
 * {@link import('../core/featureLinks').markLinkVisited}), by the
 * baseline of the line paint expressions
 * ({@link import('../core/paintExpressions').DEFAULT_FEATURE_PAINT}).
 *
 * The link preview (MapML.js's `.mapml-link-preview` toast showing
 * the resolved `href`) is the renderer's, see `MapLibreRenderer`.
 */
export declare class MapA extends HTMLElement {
    #private;
    static readonly observedAttributes: readonly ["href", "target", "type", "inplace"];
    get href(): string;
    set href(value: string);
    get target(): string;
    set target(value: string);
    get type(): string;
    set type(value: string);
    /**
     * Boolean-attribute-style reflector. Present + any value → `true`
     * (`getAttribute` returns the string value or `''` for a bare
     * `inplace` attribute); absent → `false`. Matches MapML.js's
     * intent (its upstream setter has a typo — `'inpalce'` — this
     * port fixes it).
     */
    get inplace(): boolean;
    set inplace(value: boolean);
    /**
     * MapML.js JS-API parity: return the ancestor `<mapml-viewer>` for
     * this anchor. Shadow-crossing so a `<map-a>` grafted inside a
     * `<map-layer src="…">` remote-content shadow root still resolves
     * the enclosing viewer.
     */
    getMapEl(): MapmlViewer | null;
    /** MapML.js JS-API parity: ancestor `<map-layer>`, shadow-crossing. */
    getLayerEl(): MapLayer | null;
    /** MapML.js JS-API parity: ancestor `<map-feature>`, shadow-crossing. */
    getFeatureEl(): MapFeature | null;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
}
//# sourceMappingURL=map-a.d.ts.map