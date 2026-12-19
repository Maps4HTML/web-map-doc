/**
 * Drag-to-reorder for `<fieldset class="mapml-layer-item">` and
 * `<fieldset class="mapml-layer-extent">` inside the layer control.
 *
 * Ports the pointer/touch handler from MapML.js's
 * `createLayerControlForLayer.js` / `createLayerControlForExtent.js`.
 * Both files there duplicate the same algorithm; we factor it out.
 *
 * Behaviour (MapML.js parity, user-observable):
 *   - Drag only starts when the pointer goes down on the label surface
 *     (the toggle label wrapping the checkbox + name span) — not on the
 *     checkbox itself, and not on the settings/remove buttons.
 *   - The dragged fieldset is translated with the pointer and its
 *     siblings shuffle around it via `insertBefore`; a 15px dead-zone
 *     avoids jitter on tiny movements.
 *   - `aria-grabbed` / `aria-dropeffect` cycle for AT, and the parent
 *     container gets the `mapml-draggable` class while a drag is in
 *     progress (used by CSS to disable pointer-events on siblings).
 *   - Uses the shadow root's `elementFromPoint` so hit testing works
 *     from inside `<mapml-viewer>`'s shadow DOM.
 *   - On drop, if the fieldset ended up at a different index, invokes
 *     `onDrop(newOrder)` with the fieldsets in their post-drop order.
 *     The callback is expected to (a) move the corresponding MapML
 *     elements in the light-DOM tree using the `data-moving` guard so
 *     the elements' connect/disconnect callbacks don't tear down their
 *     renderer state, and (b) update z-order in the renderer.
 */
/** Root the drag helper uses for `elementFromPoint`. */
type HitTestRoot = Pick<Document, 'elementFromPoint'>;
export interface DragToReorderOptions {
    /** The draggable fieldset. */
    fieldset: HTMLFieldSetElement;
    /**
     * Shadow root (or document) to hit-test against during the drag.
     * `document.elementFromPoint` would return the shadow host, not the
     * fieldset under the pointer, so callers pass in the viewer's shadow
     * root here.
     */
    hitTestRoot: HitTestRoot;
    /** Selector matching sibling fieldsets that are legal swap targets. */
    siblingSelector: string;
    /**
     * Invoked after the pointer is released when the fieldset ended up at
     * a different index than where it started. `newOrder` reflects the
     * post-drop fieldset order inside the same parent.
     */
    onDrop: (newOrder: readonly HTMLFieldSetElement[]) => void;
}
/**
 * Install pointer + touch drag handlers on `fieldset`. Returns a
 * teardown function; callers rarely need it because rebuilding the
 * layer control tears down the whole fieldset anyway.
 */
export declare function installDragToReorder(options: DragToReorderOptions): () => void;
export {};
//# sourceMappingURL=layerControlDrag.d.ts.map