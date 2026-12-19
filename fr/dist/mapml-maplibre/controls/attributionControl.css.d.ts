/**
 * Attribution-control stylesheet for the MapML-MapLibre
 * {@link MapmlAttributionControl}.
 *
 * Ported subset of `MapML.js/src/mapml.css` covering the keyboard-shortcuts
 * dialog that `AttributionButton` injects into the map container. The
 * selectors are kept identical to MapML.js so authors familiar with it can
 * target the same classes:
 *
 *   .shortcuts-dialog          — the modal `<dialog>` element
 *   .shortcuts-button          — the opener button in the attribution popover
 *
 * The `.shortcuts-button` also carries `.mapml-button` (defined in
 * layerControl.css.ts) for the generic seamless-button reset.
 *
 * `.mapml-maplibre-logo` sizes the official MapLibre wordmark
 * ({@link MAPLIBRE_LOGO_ICON}) so it renders inline in the
 * `|`-separated attribution row.
 */
export declare const attributionControlCss = "\n.shortcuts-dialog {\n  position: relative;\n}\n\n.shortcuts-dialog > ul > li > kbd {\n  background-color: lightgrey;\n  padding-right: 4px;\n  padding-left: 4px;\n  border-radius: 4px;\n}\n\n.shortcuts-dialog > button {\n  font-size: inherit;\n}\n\n.shortcuts-dialog > button.shortcuts-close {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n}\n\n.shortcuts-dialog > ul {\n  padding: 0;\n  list-style-type: none;\n}\n\nimg.mapml-maplibre-logo {\n  height: 16px;\n  width: auto;\n  vertical-align: middle;\n}\n";
//# sourceMappingURL=attributionControl.css.d.ts.map