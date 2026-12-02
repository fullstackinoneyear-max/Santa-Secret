/* Live countdowns to the next occurrence of a calendar date. */
(function () {
  const blocks = document.querySelectorAll("[data-countdown]");
  const DAY = 86400000;

  /** Next occurrence of month/day (local time). Stays on the day itself until it ends. */
  function target(month, day, now) {
    let t = new Date(now.getFullYear(), month - 1, day);
    if (now >= new Date(t.getTime() + DAY)) t = new Date(now.getFullYear() + 1, month - 1, day);
    return t;
  }

  function update(block) {
    const now = new Date();
    const t = target(+block.dataset.month, +block.dataset.day, now);
    const diff = t - now;
    const note = block.querySelector("[data-note]");

    if (diff <= 0) {
      setUnits(block, 0, 0, 0, 0);
      note.textContent = `It is ${block.dataset.name} today!`;
      return;
    }
    setUnits(block,
      Math.floor(diff / DAY),
      Math.floor(diff / 3600000) % 24,
      Math.floor(diff / 60000) % 60,
      Math.floor(diff / 1000) % 60);
    const date = t.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    note.textContent = `${block.dataset.name} is on ${date}.`;
  }

  function setUnits(block, d, h, m, s) {
    const values = { days: d, hours: h, minutes: m, seconds: s };
    Object.entries(values).forEach(([unit, value]) => {
      block.querySelector(`[data-unit="${unit}"]`).textContent = String(value).padStart(unit === "days" ? 1 : 2, "0");
    });
  }

  const tick = () => blocks.forEach(update);
  tick();
  setInterval(tick, 1000);
})();
