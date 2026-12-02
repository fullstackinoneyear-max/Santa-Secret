/* Small shared helpers. Everything lives under the global SS namespace. */
window.SS = window.SS || {};

SS.utils = {
  $(selector, root = document) { return root.querySelector(selector); },

  /** Fisher-Yates shuffle using crypto randomness. */
  shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.randomInt(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  randomInt(max) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  },

  formatDate(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  },

  async copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch { return false; }
  },

  toast(message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }
};
