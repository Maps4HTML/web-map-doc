import type { MapInputDef } from '../core/template';
import { type MapmlExtent, type PcrsBounds } from '../core/crs';
import { type ExtentMeta, type ZoomMeta } from '../core/mapMeta';
import { type MapmlProjection } from '../core/projection';
import { MapLayer, type LayerExtent } from './map-layer';
import type { MapMeta } from './map-meta';
import type { MapmlViewer } from './mapml-viewer';
import type { Locale } from '../i18n/locale';
import { MapmlLayerGroup } from '../core/mapml/MapmlLayerGroup';
/**
 * `<map-extent>` — projection-scoped grouping of `<map-input>` and `<map-link>`.
 *
 * Provides:
 *   - `units`: the projection identifier (`OSMTILE`, `GLOBE`); the URL template
 *     engine refuses unsupported projections.
 *   - `checked` / `hidden`: visibility flags ANDed with the parent `<map-layer>`'s
 *     own `checked`/`hidden` to determine whether registered renderer layers
 *     should be shown.
 *   - `opacity`: 0..1 applied to all renderer layers registered by descendant
 *     `<map-link>` elements.
 *
 * Child `<map-link>` elements ask their owning extent for the `MapInputDef`
 * list before evaluating their `tref`.
 */
export declare class MapExtent extends HTMLElement {
    #private;
    static readonly observedAttributes: readonly ["units", "checked", "hidden", "label", "opacity", "disabled"];
    /**
     * Public getter for this extent's internal {@link MapmlLayerGroup}.
     * Exposed so `<map-link>` (from Stage 8 onwards) can push handles
     * directly via `extent.group.addLayer(handle)`, and `MapmlViewer`'s
     * reorder pipeline can restack this extent's leaves via
     * `group.reorder(…)`. Return type is widened to the subclass so
     * callers who need the MapML-shape `setChecked` / `setDisabled` /
     * `setHidden` axes can reach them without a downcast.
     */
    get group(): MapmlLayerGroup;
    get viewer(): MapmlViewer | null;
    get parentLayer(): MapLayer | null;
    get units(): MapmlProjection;
    get checked(): boolean;
    set checked(value: boolean);
    /**
     * Read-only reflection of the `disabled` attribute. The attribute is
     * written only by {@link #validateDisabled}; setting it from author
     * code has no persistent effect — the next validation pass will
     * overwrite it. Matches MapML.js's `map-extent.disabled` semantics.
     *
     * An extent is disabled when:
     *   1. Its `units` don't match the viewer's `projection`, or
     *   2. None of its tref-bearing `<map-link>` children is currently
     *      visible (bounds don't overlap the map view, current zoom is
     *      outside every link's zoom range, or the extent has no
     *      tref-bearing links at all).
     *
     * Rule 2 tracks the current view: the viewer's `moveend` handler
     * re-runs `validateDisabled` on every extent so panning off a
     * layer's bounds flips its author-visible state to disabled.
     */
    get disabled(): boolean;
    get label(): string;
    get opacity(): number;
    /**
     * Reflect the numeric opacity back to the `opacity` attribute so
     * `element.opacity = 0.5` and `element.setAttribute('opacity', '0.5')`
     * both round-trip through the same code path. Out-of-range values are
     * ignored to match MapML.js's setter contract.
     */
    set opacity(value: number);
    setOpacity(value: number): void;
    /**
     * True when this extent's registered renderer layers should be
     * painted — i.e. the extent is `checked`, not `disabled`, and its
     * owning `<map-layer>` is `checked`. The `hidden` attribute is
     * deliberately **not** consulted (per the MapML spec, `hidden`
     * hides the extent from the layer control but does not affect
     * rendering).
     *
     * NOTE: distinct from MapML.js's `isVisible()` — which asks
     * whether the extent's *bounds* and *zoom* intersect the current
     * map view. `<map-link>.isVisible()` in this port carries that
     * viewport-intersection semantic; `renders` is purely about the
     * `checked` / `disabled` on/off state driving the renderer.
     */
    get renders(): boolean;
    /**
     * Snapshot of all direct `<map-input>` + `<map-select>` children as
     * plain definitions. `<map-select>`s are synthesised as `type:
     * "hidden"` inputs whose `value` is the current selection \u2014 the
     * template engine's existing fallback branch (`imageValueFor` /
     * `queryValueFor`) then substitutes them without special-casing.
     * Matches MapML.js's `_setUpTemplateVars` behaviour, which likewise
     * treats a `<map-select>` as an input whose `value` is `htmlselect.value`.
     */
    getInputs(): MapInputDef[];
    /**
     * Parsed direct-child `<map-meta name="extent">` as PCRS bounds
     * (already reprojected from whichever CS the author wrote), or
     * `null` when absent / malformed. Only *direct* children are
     * inspected, so a meta nested deeper (e.g. inside a `<map-link>`
     * sub-tree) does not leak up.
     */
    get extentMeta(): ExtentMeta | null;
    /**
     * Parsed direct-child `<map-meta name="zoom">` as `{ min, max }`, or
     * `null` when absent / malformed.
     */
    get zoomMeta(): ZoomMeta | null;
    /**
     * Bounds contributed by this extent to its parent layer's union, in
     * PCRS meters: the union of
     *
     *   1. its direct-child `<map-meta name="extent">` (GCRS \u2192 PCRS), and
     *   2. its `<map-input type="location">` axis pair, via
     *      {@link inputsToPcrsBounds},
     *
     * or `null` when neither is present. MapML.js's `_calculateBounds`
     * starts from the extent's meta and extends it by each template
     * link's bounds, so a meta box widens the inputs' box rather than
     * being ignored beside it.
     *
     * The parent `<map-layer>` walks its extents' `pcrsBounds` and unions
     * them; when nothing contributes, the layer falls back to its own
     * meta / projection default. Splitting the intermediate value out
     * keeps the derivation composable across the layer / extent pair
     * and mirrors MapML.js's `_extentLayer.bounds` field.
     */
    get pcrsBounds(): PcrsBounds | null;
    /**
     * Zoom range contributed by this extent to its parent layer's union.
     * Uses MapML.js's fallback priority (own `<map-meta name="zoom">` \u2192
     * parent `<map-layer>`'s `<map-meta name="zoom">` \u2192
     * `<map-input type="zoom">` min/max), matching `_getZoomBounds` in
     * `map-link.js`. Returns `null` when nothing declares a range.
     *
     * The native zooms come only from the `<map-input type="zoom">`, else
     * equal the range (MapML.js `_getZoomBounds`).
     */
    get zoomRange(): MapmlExtent['zoom'] | null;
    /**
     * The multi-CRS extent envelope for this element (matches MapML.js's
     * `<map-extent>.extent`). See {@link MapmlExtent} in `src/core/crs.ts`
     * for the field layout.
     *
     * Bounds fallback chain (first hit wins):
     *   1. {@link MapExtent.pcrsBounds} \u2014 own `<map-input>` pair or
     *      own `<map-meta name="extent">`.
     *   2. Parent `<map-layer>`'s `<map-meta name="extent">`.
     *   3. Projection's whole extent.
     *
     * Zoom fallback: {@link MapExtent.zoomRange} (which already cascades
     * through extent-meta \u2192 parent-layer-meta \u2192 input min/max)
     * \u2192 projection's native zoom range.
     *
     * The middle step (parent-layer meta) matches MapML.js's
     * `<map-link>.getFallbackBounds` walk-up via `getMeta('extent')`, so
     * a bare `<map-extent>` still inherits a useful bbox when the layer
     * declares one.
     *
     * Returns `null` only when the extent isn't yet attached to a viewer.
     */
    get extent(): LayerExtent | null;
    registerChildLayer(id: string): void;
    unregisterChildLayer(id: string): void;
    /** Number of renderer layers this extent currently owns. */
    get childLayerCount(): number;
    /**
     * Iterate the renderer layer ids owned by this extent, in group
     * DOM order (which is the order in which `<map-link>` children
     * registered themselves). Consumed by
     * {@link MapmlViewer.applyLayerReorder} to re-stack MapLibre
     * layers after a drag-to-reorder.
     */
    childLayerIds(): IterableIterator<string>;
    /**
     * Force this extent's own group-rendered state to reflect its
     * `checked` and `disabled` axes. Layer-level `checked` is composed
     * automatically via the tree cascade (this group is a child of
     * the owning layer's group), so it must NOT be consulted here —
     * doing so would double-count the layer's contribution.
     *
     * The two axes are pushed independently onto the group; the
     * subclass's `effectiveRendered()` ANDs them (and cascades to
     * leaves + descendant groups) internally. Same net effect as the
     * previous single `setRendered(checked && !disabled)` call, with
     * the composition responsibility moved off this element and onto
     * the group primitive that owns the semantics.
     */
    refreshVisibility(): void;
    /**
     * Teardown + re-apply every direct-child `<map-link>` so a
     * `<map-select>` change (or any other extent-level input mutation)
     * flows through as a fresh template resolution. Each link's
     * {@link MapLink.refresh} unregisters its MapLibre source /
     * listeners and re-fires `#apply()`, which reads the current
     * {@link getInputs} \u2014 including the up-to-date
     * `<map-select>.value` \u2014 to build the new URL.
     *
     * Mirrors MapML.js's `_extentLayer.redraw()` seam that
     * `<map-select>`'s change handler kicks in `map-select.js`.
     */
    refreshLinks(): void;
    /**
     * Pan + zoom the viewer to this extent: MapML.js's
     * `map.setView(center, Util.getMaxZoom(bounds, map, minZoom, maxZoom))`
     * — the PCRS box's centre at the deepest whole level that shows it
     * (`renderer.getMaxZoom`), even when that is outside the extent's zoom
     * range.
     */
    zoomTo(): void;
    /**
     * Outer HTML for this extent, with its URLs made absolute, for the
     * layer context menu's “Copy Sub-layer” action (see {@link resolvedOuterHTML}).
     */
    getOuterHTML(): string;
    /**
     * MapML.js JS-API parity: returns the ancestor `<mapml-viewer>`
     * (or `null` when this extent is detached). Shadow-crossing so a
     * remote-hosted extent inside a `<map-layer src="…">` shadow root
     * still resolves the enclosing viewer. Thin alias for the
     * {@link viewer} getter, kept for source-compatibility with
     * MapML.js callers (`ext.getMapEl()`).
     */
    getMapEl(): MapmlViewer | null;
    /**
     * MapML.js JS-API parity: returns the ancestor `<map-layer>` (or
     * `null` when this extent is detached). Thin alias for
     * {@link parentLayer}, kept for source-compatibility with
     * MapML.js callers (`ext.getLayerEl()`).
     */
    getLayerEl(): MapLayer | null;
    /**
     * MapML.js JS-API parity: look up the nearest `<map-meta>` for a
     * given axis (`'zoom'` / `'extent'` / `'cs'`). Search order:
     *
     *   1. this extent's own direct-child `<map-meta name=…>`,
     *   2. the parent `<map-layer>`'s direct-child `<map-meta name=…>`
     *      — via {@link MapLayer.contentRoot} so remote-content layers
     *      (with grafted `<map-head>` metas in the shadow root) resolve
     *      transparently.
     *
     * Nested metas (e.g. under a `<map-link>`) are deliberately NOT
     * searched — matches MapML.js's `:scope >` traversal.
     *
     * Returns `null` for any name outside the recognised set or when no
     * matching meta exists. Mirrors MapML.js's `map-extent.getMeta`.
     */
    getMeta(name: string): MapMeta | null;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void;
    /**
     * Public entry point for parents/tests to force a disabled recheck.
     * Delegates to the private `#validateDisabled`. Named without a
     * leading `_` because it's a real API surface (called from the
     * owning `<map-layer>`'s own `validateDisabled`).
     */
    validateDisabled(): boolean;
    /**
     * Build the MapML.js-style layer-control fieldset for this extent. The
     * returned `<fieldset class="mapml-layer-extent">` carries the same class
     * structure as MapML.js so authors can target it with the same CSS.
     *
     * `locale` is passed in by the parent {@link MapLayer.getLayerControlHTML}
     * so all UI strings come from the same {@link Locale} object that
     * drives the rest of the viewer's chrome.
     */
    getLayerControlHTML(locale: Locale): HTMLFieldSetElement;
}
//# sourceMappingURL=map-extent.d.ts.map