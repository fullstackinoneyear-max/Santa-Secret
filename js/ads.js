/* Loads Adsterra banners into the slots marked with data-ad="...".
   Each ad runs inside its own iframe, so several banners can share a page
   without clashing, and ads load only when they are about to be seen. */
(function () {
  const config = window.SS && SS.adsConfig;
  if (!config || !config.enabled) return;

  const phone = window.matchMedia("(max-width: 760px)");
  const slots = document.querySelectorAll("[data-ad]");

  /** Choose the desktop or mobile variant, or null when no key is set. */
  function getVariant(entry) {
    if (!entry) return null;
    const variant = entry.mobile && phone.matches ? entry.mobile : entry.desktop || entry;
    return variant && variant.key ? variant : null;
  }

  function scriptUrl(variant) {
    if (variant.src) return variant.src.startsWith("//") ? `https:${variant.src}` : variant.src;
    return `https://www.highperformanceformat.com/${encodeURIComponent(variant.key)}/invoke.js`;
  }

  function buildDocument(variant) {
    const options = { key: variant.key, format: "iframe", height: variant.height, width: variant.width, params: {} };
    return `<!DOCTYPE html><html><head><style>html,body{margin:0;overflow:hidden;background:transparent}</style></head><body>` +
      `<script>atOptions = ${JSON.stringify(options)};<\/script>` +
      `<script src="${scriptUrl(variant)}"><\/script></body></html>`;
  }

  function loadAd(slot, variant) {
    const frame = document.createElement("iframe");
    frame.title = "Advertisement";
    frame.width = variant.width;
    frame.height = variant.height;
    frame.setAttribute("scrolling", "no");
    frame.srcdoc = buildDocument(variant);
    slot.replaceChildren(frame);
  }

  const observer = typeof window.IntersectionObserver === "function"
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          loadAd(entry.target, entry.target._variant);
        });
      }, { rootMargin: "200px" })
    : null;

  slots.forEach((slot) => {
    const variant = getVariant(config.slots[slot.dataset.ad]);
    if (!variant) return; // not configured: the slot stays hidden
    slot._variant = variant;
    slot.hidden = false;
    observer ? observer.observe(slot) : loadAd(slot, variant);
  });
})();
