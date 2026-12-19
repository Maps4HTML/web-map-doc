/**
 * Stylesheet for the {@link MapmlSearchControl} top-left control.
 *
 * Ports the `.mapml-search-*` block from MapML.js's
 * `src/mapml.css` so the two renderers present the same button,
 * slide-in panel, input, and results list. Two adaptations from
 * upstream:
 *
 *   1. **Selector specificity.** MapLibre's own `maplibre-gl.css`
 *      styles `.maplibregl-ctrl-group button` (specificity 0,1,1),
 *      which beats a bare `.mapml-search-button` class (0,1,0). We
 *      compound our selectors as `.mapml-search-control
 *      button.mapml-search-button` (0,2,1) so our sizing + flex
 *      centering win the cascade. Same trick
 *      [reloadButton.css.ts](./reloadButton.css) uses.
 *   2. **Button size 40×40** instead of MapML.js's 44×44, matching
 *      the rest of the MapML-MapLibre control set (see
 *      [iconOverrides.css.ts](./iconOverrides.css)) so the search
 *      button stacks visually flush with zoom / reload / fullscreen.
 *
 * Layout contract:
 *   - `.mapml-search-button` is a 40×40 button hosting a 24×24 SVG
 *     magnifier icon, flex-centred.
 *   - `.mapml-search-panel` slides in from the map's left edge
 *     (250px wide, full height) and lives *inside* the MapLibre
 *     `map.getContainer()` element so it clips to the map area.
 *   - `.mapml-search-close` is a small ledge on the panel's right
 *     edge that's only visible when the panel is open.
 */
export declare const searchControlCss = "\n/* Search control */\n.mapml-search-control {\n  z-index: 1000;\n}\n.mapml-search-control button.mapml-search-button {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 40px;\n  height: 40px;\n  padding: 0;\n  cursor: pointer;\n  background: #fff;\n  border: none;\n  border-radius: 4px;\n  color: #333;\n}\n.mapml-search-control button.mapml-search-button svg {\n  display: block;\n}\n.mapml-search-control button.mapml-search-button:hover {\n  background: #f4f4f4;\n}\n.mapml-search-control button.mapml-search-button[aria-disabled='true'] {\n  cursor: default;\n  color: #bbb;\n}\n.mapml-search-control button.mapml-search-button[aria-disabled='true']:hover {\n  background: #fff;\n}\n.mapml-search-panel[hidden] {\n  display: none !important;\n}\n.mapml-search-panel {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 250px;\n  height: 100%;\n  background: #fff;\n  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.2);\n  display: flex;\n  flex-direction: column;\n  transform: translateX(-100%);\n  transition: transform 0.2s ease-in-out;\n  z-index: 10000;\n}\n.mapml-search-panel-open {\n  transform: translateX(0);\n}\n.mapml-search-input {\n  width: calc(100% - 16px);\n  margin: 8px;\n  padding: 6px 8px;\n  border: 1px solid #ccc;\n  border-radius: 4px;\n  font-size: 14px;\n  box-sizing: border-box;\n}\n.mapml-search-input:focus {\n  outline: 2px solid #4a90d9;\n  border-color: #4a90d9;\n}\n.mapml-search-results {\n  flex: 1;\n  overflow-y: auto;\n  padding: 0 8px 8px;\n}\n.mapml-search-result {\n  display: block;\n  width: 100%;\n  padding: 8px;\n  border: none;\n  border-bottom: 1px solid #eee;\n  background: #fff;\n  text-align: left;\n  font-size: 13px;\n  cursor: pointer;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.mapml-search-result:hover {\n  background: #f0f0f0;\n}\n.mapml-search-result:focus {\n  outline: 2px solid #4a90d9;\n  outline-offset: -2px;\n}\n.mapml-search-panel button.mapml-search-close {\n  position: absolute;\n  right: -24px;\n  top: 50%;\n  transform: translateY(-50%);\n  width: 24px;\n  height: 36px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 0;\n  cursor: pointer;\n  background: #fff;\n  border: 1px solid #ccc;\n  border-left: none;\n  border-radius: 0 4px 4px 0;\n  box-shadow: 2px 0 3px rgba(0, 0, 0, 0.1);\n  visibility: hidden;\n  color: #333;\n}\n.mapml-search-panel button.mapml-search-close svg {\n  display: block;\n}\n.mapml-search-panel-open button.mapml-search-close {\n  visibility: visible;\n}\n";
//# sourceMappingURL=searchControl.css.d.ts.map