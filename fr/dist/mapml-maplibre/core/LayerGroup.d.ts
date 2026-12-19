/**
 * Framework-agnostic ordered container of renderer layers, with
 * cascading rendered-state + opacity and the "child index === z-position"
 * invariant that MapML.js relies on Leaflet's `L.LayerGroup` for.
 *
 * The primitive knows nothing about MapLibre, DOM, or the MapML
 * elements — those layer on top in `src/core/mapml/` and `src/renderer/`.
 * A concrete `RendererLayer` handle is produced per-kind by the
 * `MapRenderer` factory in Stage 5; Stage 1 tests satisfy the contract
 * with hand-rolled spies.
 *
 * TERMINOLOGY:
 *   - `LayerGroup.setRendered(bool)` / `isRendered` / `effectiveRendered`
 *     — the on/off *toggle* semantic: is this group in the render list?
 *     Composed via `AND` up the ancestor chain. Matches
 *     `<map-extent>.renders` in the port today; distinct from
 *     MapML.js's `<map-link>.isVisible()` which is a viewport-
 *     intersection predicate (that concept stays on `<map-link>`).
 *   - `RendererLayer.setVisible(bool)` — the *native renderer* push,
 *     e.g. MapLibre's `layout.visibility: 'visible' | 'none'`. Fires
 *     only when the group's `effectiveRendered` flips.
 *
 * `LayerGroup` deliberately does NOT implement `RendererLayer` — the
 * two concepts are separate and the union `GroupChild` handles the
 * composite pattern via `instanceof LayerGroup` discrimination.
 */
/** Opaque callback returned by every `on…` subscription. */
export type Unsubscribe = () => void;
/**
 * Contract every *leaf* in the tree satisfies. Groups are a separate
 * type (`LayerGroup`) — the composite pattern uses the `GroupChild`
 * union rather than interface subtyping, so leaf-only ops like
 * `setVisible` stay leaf-only.
 */
export interface RendererLayer {
    readonly id: string;
    readonly kind: 'raster-tile' | 'wms-tile' | 'image' | 'feature-collection' | 'vector-tile' | 'map-tile-run' | 'mapml-tile' | 'custom-tile';
    /**
     * MapLibre-side stacking anchor: the id of the real renderer layer
     * that sits at the top of this handle's stack. For simple handles
     * (raster / wms / image) this equals `id`. For composite handles
     * (feature-collection with fill / line / circle sub-layers) this
     * is the top-most sub-layer's id.
     *
     * Used by `moveAbove` implementations to know which concrete
     * layer to insert *above* when the caller passes a composite as
     * the anchor.
     */
    readonly topStackingId: string;
    setVisible(visible: boolean): void;
    setOpacity(opacity: number): void;
    moveAbove(below?: RendererLayer): void;
    remove(): void;
}
export type GroupChild = LayerGroup | RendererLayer;
export interface LayerGroupOptions {
    rendered?: boolean;
    opacity?: number;
}
export declare class LayerGroup {
    #private;
    readonly id: string;
    /**
     * Discriminator so consumers iterating `.children()` can tell a
     * group from a leaf without importing the class. Deliberately
     * distinct from any `RendererLayer.kind` value; leaves have
     * concrete kinds like `'raster-tile'` while groups are always
     * `'group'`. `instanceof LayerGroup` is the preferred discriminator
     * inside this module; the `.kind` field is the public alternative.
     */
    readonly kind: "group";
    constructor(id: string, options?: LayerGroupOptions);
    addLayer(child: GroupChild): this;
    insertLayerAt(index: number, child: GroupChild): this;
    removeLayer(child: GroupChild): this;
    clearLayers(): this;
    hasLayer(child: GroupChild): boolean;
    get size(): number;
    isEmpty(): boolean;
    parent(): LayerGroup | null;
    root(): LayerGroup;
    children(): IterableIterator<GroupChild>;
    leaves(): IterableIterator<RendererLayer>;
    eachLayer(fn: (child: GroupChild) => void): void;
    /** Own state; ignore ancestors. See `effectiveRendered` for the composed value. */
    isRendered(): boolean;
    /**
     * `AND`-composed with every ancestor's own `#rendered`. When any
     * ancestor is toggled off the whole subtree comes out of the
     * render list, regardless of what descendants say about
     * themselves.
     */
    effectiveRendered(): boolean;
    setRendered(rendered: boolean): void;
    getOpacity(): number;
    effectiveOpacity(): number;
    setOpacity(opacity: number): void;
    reorder(newOrder: readonly GroupChild[]): void;
    /**
     * Re-establish renderer painter order for every leaf in this
     * subtree from the current tree order: bottom→top, first leaf goes
     * to "top of stack" (no anchor), each subsequent leaf stacks above
     * the previous.
     *
     * Unlike {@link reorder} this takes no new order and fires no
     * reorder listeners — it simply reasserts the existing tree order
     * against the renderer. A handle's native layer is created at the
     * TOP of the renderer stack (MapLibre `addLayer` with no `beforeId`),
     * so a handle whose remote content loads *after* the initial layout
     * would otherwise paint above earlier layers regardless of its
     * logical position. Callers invoke this after asynchronous handle
     * creation to snap the stack back to DOM order.
     */
    restack(): void;
    moveChild(child: GroupChild, toIndex: number): void;
    /**
     * Restack every leaf in this group so the entire subtree sits
     * contiguously above `below` (or at the top when `below` is
     * omitted). Groups aren't renderer-stacked themselves — only
     * their leaves are — so the semantic "move this subtree" cashes
     * out as a per-leaf `moveAbove` cascade.
     */
    moveAbove(below?: RendererLayer): void;
    remove(): void;
    onAdd(fn: (child: GroupChild) => void): Unsubscribe;
    onRemove(fn: (child: GroupChild) => void): Unsubscribe;
    onReorder(fn: () => void): Unsubscribe;
    onEffectiveRenderedChange(fn: (v: boolean) => void): Unsubscribe;
    onEffectiveOpacityChange(fn: (o: number) => void): Unsubscribe;
    /**
     * Subclass hook. Concrete subclasses that add extra axes to
     * `effectiveRendered()` (e.g. `MapmlLayerGroup`'s `checked` /
     * `disabled`) call this after mutating their own axis to trigger
     * the leaf cascade + change-event fire. Not part of the public
     * API — underscore prefix marks it internal-to-the-hierarchy.
     */
    protected _recomputeEffectiveRendered(): void;
}
//# sourceMappingURL=LayerGroup.d.ts.map