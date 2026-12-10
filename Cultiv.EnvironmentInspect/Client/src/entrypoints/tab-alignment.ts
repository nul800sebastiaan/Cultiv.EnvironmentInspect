import { DASHBOARD_LABEL } from "../dashboards/label.js";

// The emoji in the dashboard tab label is rendered with a fallback font whose taller metrics
// stretch the line box of the Environment tab only, pushing its text ~1.5px below the other tabs.
// uui-tab sets its own line-height inside its shadow root, so a normal stylesheet can't reach it.
// A line-height of 1.2 matches what the regular font resolves to and takes the emoji out of the equation.
const tabFix = new CSSStyleSheet();
tabFix.replaceSync("#button { line-height: 1.2; }");

function applyTabFix(tab: HTMLElement) {
    const root = tab.shadowRoot;
    if (!root || tab.getAttribute("label") !== DASHBOARD_LABEL) return;
    if (!root.adoptedStyleSheets.includes(tabFix)) {
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, tabFix];
    }
}

// Cosmetic only: if UUI changes shape this quietly does nothing and the tab is just 1.5px off again.
// Hooks Lit's firstUpdated rather than connectedCallback: browsers read a custom element's lifecycle
// callbacks once at registration, so patching connectedCallback afterwards has no effect.
export function fixDashboardTabAlignment() {
    customElements.whenDefined("uui-tab").then(() => {
        try {
            const proto = customElements.get("uui-tab")?.prototype as
                | { firstUpdated?: (...args: unknown[]) => void }
                | undefined;
            if (!proto) return;

            const original = proto.firstUpdated;
            proto.firstUpdated = function (this: HTMLElement, ...args: unknown[]) {
                original?.apply(this, args);
                applyTabFix(this);
            };
        } catch {
            // ignore, see above
        }
    });
}
