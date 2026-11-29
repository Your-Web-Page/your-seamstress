/**
 * Some browser extensions (VPN and translation tools in particular) stamp
 * private markers such as `bis_skin_checked` onto every element before React
 * hydrates. React then compares those foreign attributes with the server HTML
 * and reports a hydration mismatch even though the application output is
 * identical.
 *
 * Remove only those known third-party markers before hydration. Real
 * server/client differences are left untouched, so React still reports them.
 */
const EXTENSION_MARKERS = ['bis_skin_checked', 'bis_register'] as const;
const MARKER_SELECTOR = EXTENSION_MARKERS.map((attribute) => `[${attribute}]`).join(',');

/** removeExtensionMarkers. */
function removeExtensionMarkers(root: ParentNode): void {
  root.querySelectorAll<Element>(MARKER_SELECTOR).forEach((element) => {
    for (const attribute of EXTENSION_MARKERS) element.removeAttribute(attribute);
  });
}

removeExtensionMarkers(document);

if (typeof MutationObserver !== 'undefined') {
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'attributes' && mutation.attributeName) {
        if (EXTENSION_MARKERS.includes(mutation.attributeName as (typeof EXTENSION_MARKERS)[number])) {
          (mutation.target as Element).removeAttribute(mutation.attributeName);
        }
        continue;
      }

      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) continue;
        for (const attribute of EXTENSION_MARKERS) {
          if (node.hasAttribute(attribute)) node.removeAttribute(attribute);
        }
        removeExtensionMarkers(node);
      }
    }
  });

  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [...EXTENSION_MARKERS],
  });
}
