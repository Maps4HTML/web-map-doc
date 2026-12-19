/**
 * Ported from Leaflet's `Map.TapHold` (as MapML-OpenLayers'
 * `handlers/TapHold.js`), which MapML.js gets with Leaflet. Mobile Safari
 * fires no `contextmenu` on a long press, so a touch held still for
 * `TAP_HOLD_DELAY` gets a simulated one, dispatched on the element under the
 * finger. The layer control uses it, so a long press on a layer or extent
 * opens its menu (`LayerContextMenu` hears it on the shadow root); the map
 * canvas has its own long-press handler (`ContextMenu`).
 */
/**
 * Leaflet's `tapHold` default: `Browser.touchNative && Browser.safari &&
 * Browser.mobile`. Every other browser fires `contextmenu` on a long press.
 */
export declare function tapHoldNeeded(): boolean;
export declare class TapHold {
    #private;
    constructor(container: HTMLElement);
    enable(): void;
    disable(): void;
}
//# sourceMappingURL=TapHold.d.ts.map