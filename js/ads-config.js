window.SS = window.SS || {};

/* ---------------------------------------------------------------------------
   ADSTERRA SETTINGS: this is the only file you need to edit for ads.

   1. In Adsterra, add your website and create a Banner ad unit for each
      placement below, using the sizes shown.
   2. Adsterra gives you a code snippet with a 'key' value. Copy that key
      into the matching slot.
   3. If the snippet loads its script from a different address than
      https://www.highperformanceformat.com/KEY/invoke.js, also paste that
      full address into `src`.
   Slots with an empty key stay hidden, so the page never shows empty boxes.
--------------------------------------------------------------------------- */
SS.adsConfig = {
  enabled: true,
  slots: {
    // Left and right of the content, wide screens only
    "side-left":  { key: "", width: 160, height: 600 },
    "side-right": { key: "", width: 160, height: 600 },

    // Bottom of every page: one size for desktop, one for phones
    "wide": {
      desktop: { key: "", width: 728, height: 90 },
      mobile:  { key: "", width: 320, height: 50 }
    }
  }
};
