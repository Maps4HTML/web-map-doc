/**
 * Stylesheet for the {@link ReloadButton} top-left control.
 *
 * MapLibre's default `.maplibregl-ctrl-group button` is a 29×29 px block
 * with no font size set on it, which makes the inherited `↺` glyph
 * render small and off-centre. These rules flex-centre the inner span
 * and size the button to match the rest of our controls (40×40 with a
 * 30px glyph — see `iconOverrides.css`).
 */
export declare const reloadButtonCss = "\n.mapml-reload-button button.mapml-button {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 40px;\n  height: 40px;\n  padding: 0;\n  color: #333;\n}\n\n.mapml-reload-button .mapml-reload-button-icon {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  height: 100%;\n  font-size: 30px;\n  font-weight: 700;\n  line-height: 1;\n}\n\n/* As MapML.js (mapml.css): a disabled button is a #bbb glyph on #f4f4f4. */\n.mapml-reload-button button.mapml-button[aria-disabled='true'],\n.mapml-reload-button button.mapml-button:disabled {\n  color: #bbb;\n  background-color: #f4f4f4;\n  cursor: default;\n}\n";
//# sourceMappingURL=reloadButton.css.d.ts.map