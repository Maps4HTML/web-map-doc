/**
 * Stylesheet for the {@link StaticControl} top-right toggle button.
 *
 * Sizes the button + inner icon span to match the rest of our controls
 * (40×40 with a 24px glyph, per `viewControl.css` / `iconOverrides.css`).
 *
 * Icons are Material Symbols `lock` (static on) / `lock_open` (static off),
 * Apache-2.0 licensed (https://fonts.google.com/icons), inlined as
 * URL-encoded `data:` background-images so no asset ships separately and the
 * glyph renders identically on every platform. Authors can still override
 * `.mapml-static-icon-*` with their own `background-image`.
 */
export declare const staticControlCss = "\n.mapml-static-button button.mapml-button {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 40px;\n  height: 40px;\n  padding: 0;\n  color: #333;\n}\n\n.mapml-static-button .mapml-static-button-icon {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  height: 100%;\n  /* Real icons come from background-image; hide any residual text node. */\n  font-size: 0;\n  background-position: center;\n  background-repeat: no-repeat;\n  background-size: 24px 24px;\n}\n\n.mapml-static-button .mapml-static-icon-off {\n  background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960' fill='%231f1f1f'%3E%3Cpath d='M240-160h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM240-160v-400 400Zm0 80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h280v-80q0-83 58.5-141.5T720-920q83 0 141.5 58.5T920-720h-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Z'/%3E%3C/svg%3E\");\n}\n\n.mapml-static-button .mapml-static-icon-on {\n  background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960' fill='%231f1f1f'%3E%3Cpath d='M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z'/%3E%3C/svg%3E\");\n}\n";
//# sourceMappingURL=staticControl.css.d.ts.map