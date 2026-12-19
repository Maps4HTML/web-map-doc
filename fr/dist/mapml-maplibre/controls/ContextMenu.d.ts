import type { MapmlViewer } from '../elements/mapml-viewer';
import { type Locale } from '../i18n/locale';
/**
 * An item's text as MapML.js writes it: the label, then its shortcut in
 * parentheses, e.g. `Back (<kbd>Alt+Left Arrow</kbd>)`.
 */
export declare const itemHTML: (label: string, kbd: string) => string;
export declare class ContextMenu {
    #private;
    constructor(viewer: MapmlViewer, mountInto: ShadowRoot, locale: Locale);
    /**
     * Disable or re-enable a menu item from outside the menu. Ported from
     * MapML.js `ContextMenu.toggleContextMenuItem`, which the viewer calls from
     * `_toggleControls` to disable Toggle Controls while `controls` is off.
     */
    toggleContextMenuItem(id: string, state: 'enabled' | 'disabled'): void;
    destroy(): void;
    /**
     * True while the map-level context menu (or its Copy submenu) is
     * visible. Consumers (e.g. {@link MapmlViewer.#onCanvasKeyDown})
     * use this to bail out of their own keyboard handling so arrow
     * keys and single-letter shortcuts flow to the menu instead of
     * panning the map or triggering a query. Matches the effect of
     * MapML.js's `_mapMenuVisible` gate on its keydown handler.
     */
    get isOpen(): boolean;
    close(): void;
}
//# sourceMappingURL=ContextMenu.d.ts.map