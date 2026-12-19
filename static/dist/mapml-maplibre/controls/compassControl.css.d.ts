/**
 * Stylesheet for the {@link CompassControl} top-right button.
 *
 * Sizes the button + inner needle span to match the rest of our controls
 * (40×40 with a 24px glyph, per `viewControl.css` / `staticControl.css`).
 *
 * The needle icon is a compass needle whose black end points "up" (north) at
 * 0°; the control rotates the span by `-bearing` so the black end tracks true
 * north as the map rotates in globe / perspective views. Inlined as a
 * URL-encoded `data:` background-image so no asset ships separately and it
 * renders identically on every platform. Authors can override
 * `.mapml-compass-button-icon` with their own `background-image`.
 */
export declare const compassControlCss: string;
//# sourceMappingURL=compassControl.css.d.ts.map