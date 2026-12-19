import { LayerGroup, type LayerGroupOptions } from '../LayerGroup';
export interface MapmlLayerGroupOptions extends LayerGroupOptions {
    checked?: boolean;
    disabled?: boolean;
    hidden?: boolean;
}
/**
 * `LayerGroup` subclass carrying the MapML-spec `checked` / `disabled` /
 * `hidden` semantics that both `<map-layer>` and `<map-extent>` need.
 *
 * MapML separates "affects rendering" (checked + disabled) from
 * "affects LayerControl visibility" (hidden). This class implements
 * that split so the elements no longer duplicate the two-branch
 * predicate. Concretely:
 *   - `effectiveRendered()` ANDs `checked && !disabled` against every
 *     ancestor's own `checked && !disabled`. `hidden` is deliberately
 *     NOT consulted — per spec, hidden hides from the control but
 *     does not affect rendering.
 *   - `isRenderControlVisible()` is the LayerControl's "should this
 *     layer show up in the drawer?" predicate; it consults `hidden`
 *     and non-emptiness.
 *
 * Note on names: `rendered` here means "in the render list" (the
 * `checked && !disabled` cascade). Distinct from MapML.js's
 * `<map-link>.isVisible()` which is a bounds-intersects-viewport
 * predicate — that concept stays on `<map-link>` unchanged.
 *
 * Everything else (add / remove / opacity cascade / reorder) is
 * inherited unchanged from `LayerGroup`.
 */
export declare class MapmlLayerGroup extends LayerGroup {
    #private;
    constructor(id: string, options?: MapmlLayerGroupOptions);
    isChecked(): boolean;
    isDisabled(): boolean;
    isHidden(): boolean;
    /**
     * Layer-control-side visibility: shown when not hidden AND
     * the group contains at least one leaf.
     */
    isRenderControlVisible(): boolean;
    /**
     * Own contribution to the render chain. Extends the base
     * primitive's `isRendered()` axis with MapML's `checked` +
     * `disabled` state. The base class's own `setRendered` remains
     * available but is not what MapML callers should use — they should
     * use `setChecked` / `setDisabled`.
     */
    effectiveRendered(): boolean;
    setChecked(value: boolean): void;
    setDisabled(value: boolean): void;
    setHidden(value: boolean): void;
}
//# sourceMappingURL=MapmlLayerGroup.d.ts.map