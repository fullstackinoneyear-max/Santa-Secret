/* December events page: type filters and "up next" highlighting. */
(function () {
  const items = [...document.querySelectorAll(".event")];
  const filters = [...document.querySelectorAll(".filter")];

  /* ---------- Filtering ---------- */
  function applyFilter(category) {
    items.forEach((item) => {
      item.hidden = category !== "all" && item.dataset.category !== category;
    });
    filters.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.filter === category)));
  }

  filters.forEach((btn) => btn.addEventListener("click", () => applyFilter(btn.dataset.filter)));

  /* ---------- Highlighting ---------- */
  // The season runs Dec -> Jan, so January dates belong to the following year.
  function seasonYear(now) {
    return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  }

  function toDate(mmdd, now) {
    const [month, day] = mmdd.split("-").map(Number);
    return new Date(seasonYear(now) + (month === 1 ? 1 : 0), month - 1, day);
  }

  function getRange(item, now) {
    const start = toDate(item.dataset.start, now);
    const last = toDate(item.dataset.end || item.dataset.start, now);
    const end = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1); // exclusive
    return { start, end };
  }

  function setStatus(item, className, label) {
    item.classList.add(className);
    const badge = item.querySelector(".event__status");
    if (!badge || !label) return;
    badge.textContent = label;
    badge.hidden = false;
  }

  function markTimeline() {
    const now = new Date();
    const ranges = items.map((item) => ({ item, ...getRange(item, now) }));
    const upcoming = ranges.filter((r) => r.start > now);
    const nextStart = upcoming.length ? Math.min(...upcoming.map((r) => r.start.getTime())) : null;

    ranges.forEach(({ item, start, end }) => {
      if (now >= end) setStatus(item, "is-past");
      else if (now >= start) setStatus(item, "is-today", "Happening now");
      else if (start.getTime() === nextStart) setStatus(item, "is-next", "Up next");
    });
  }

  markTimeline();
})();
