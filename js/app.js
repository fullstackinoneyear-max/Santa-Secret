/* UI controller: forms, views and routing. */
(function () {
  const { $, copy, toast, formatDate } = SS.utils;

  const MIN_PEOPLE = 3;
  const state = { exclusions: [], links: [] };

  const el = {
    views: { setup: $("#view-setup"), results: $("#view-results"), reveal: $("#view-reveal") },
    form: $("#setup-form"),
    participants: $("#participants"),
    exclA: $("#excl-a"),
    exclB: $("#excl-b"),
    exclList: $("#exclusions"),
    error: $("#form-error"),
    links: $("#links")
  };

  /* ---------- Views ---------- */
  function showView(name) {
    Object.entries(el.views).forEach(([key, node]) => (node.hidden = key !== name));
    window.scrollTo(0, 0);
  }

  /* ---------- Participants ---------- */
  function addParticipant() {
    const li = document.createElement("li");
    li.className = "participant";
    li.innerHTML = `
      <input type="text" class="participant__name" maxlength="40" placeholder="Name" aria-label="Participant name">
      <input type="text" class="participant__wish" maxlength="120" placeholder="Wish list or gift ideas (optional)" aria-label="Wish list">
      <button type="button" class="participant__remove" aria-label="Remove person">✕</button>`;
    el.participants.appendChild(li);
    refreshExclusionSelects();
  }

  function getNames() {
    return [...el.participants.querySelectorAll(".participant__name")].map((i) => i.value.trim()).filter(Boolean);
  }

  /** Map of name -> wish list text. */
  function getWishes() {
    const wishes = {};
    el.participants.querySelectorAll(".participant").forEach((row) => {
      const name = $(".participant__name", row).value.trim();
      if (name) wishes[name] = $(".participant__wish", row).value.trim();
    });
    return wishes;
  }

  function onParticipantKeydown(e) {
    if (e.key !== "Enter" || !e.target.matches(".participant__name")) return;
    e.preventDefault();
    addParticipant();
    el.participants.lastElementChild.querySelector(".participant__name").focus();
  }

  function onRemoveParticipant(e) {
    if (!e.target.matches(".participant__remove")) return;
    if (el.participants.children.length <= MIN_PEOPLE) return;
    e.target.closest("li").remove();
    refreshExclusionSelects();
  }

  /* ---------- Exclusions ---------- */
  function refreshExclusionSelects() {
    const names = [...new Set(getNames())];
    [el.exclA, el.exclB].forEach((select) => {
      const previous = select.value;
      select.replaceChildren(...names.map((name) => new Option(name, name)));
      if (names.includes(previous)) select.value = previous;
    });
    state.exclusions = state.exclusions.filter(([a, b]) => names.includes(a) && names.includes(b));
    renderExclusions();
  }

  function addExclusion() {
    const a = el.exclA.value, b = el.exclB.value;
    if (!a || !b || a === b) return;
    const exists = state.exclusions.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    if (exists) return;
    state.exclusions.push([a, b]);
    renderExclusions();
  }

  function renderExclusions() {
    el.exclList.replaceChildren();
    state.exclusions.forEach(([a, b], index) => {
      const li = document.createElement("li");
      li.className = "chip";
      const text = document.createElement("span");
      text.textContent = `${a} and ${b}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", `Remove rule for ${a} and ${b}`);
      btn.textContent = "✕";
      btn.addEventListener("click", () => { state.exclusions.splice(index, 1); renderExclusions(); });
      li.append(text, btn);
      el.exclList.appendChild(li);
    });
  }

  /* ---------- Submit ---------- */
  function showError(message) { el.error.textContent = message; el.error.hidden = false; }

  function onSubmit(e) {
    e.preventDefault();
    el.error.hidden = true;

    const names = getNames();
    if (names.length < MIN_PEOPLE) return showError(`Add at least ${MIN_PEOPLE} people to draw names.`);
    if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) return showError("Two people have the same name. Make each name unique.");

    const result = SS.draw.run(names, state.exclusions);
    if (!result) return showError("These rules make a draw impossible. Remove a rule and try again.");

    const event = {
      e: $("#event-name").value.trim() || "Secret Santa",
      b: $("#event-budget").value.trim(),
      d: $("#event-date").value
    };
    buildLinks(result, event, getWishes());
    renderLinks();
    showView("results");
  }

  /* ---------- Results ---------- */
  function buildLinks(result, event, wishes) {
    const base = location.href.split("#")[0];
    state.links = Object.entries(result).map(([giver, receiver]) => ({
      name: giver,
      event: event.e,
      url: `${base}#/reveal/${SS.codec.encode({ g: giver, r: receiver, w: wishes[receiver] || "", ...event })}`
    }));
  }

  function renderLinks() {
    el.links.replaceChildren();
    state.links.forEach((link, i) => {
      const li = document.createElement("li");
      li.className = "link-row";
      li.innerHTML = `
        <span class="link-row__name"></span>
        <span class="link-row__buttons">
          <button type="button" class="btn btn--ghost btn--small" data-copy="${i}">Copy link</button>
          <a class="btn btn--wa btn--small" target="_blank" rel="noopener">WhatsApp</a>
        </span>`;
      $(".link-row__name", li).textContent = link.name;
      const message = `Hi ${link.name}! Open your ${link.event} link to see who you drew: ${link.url}`;
      $("a", li).href = `https://wa.me/?text=${encodeURIComponent(message)}`;
      el.links.appendChild(li);
    });
  }

  async function onLinksClick(e) {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const ok = await copy(state.links[btn.dataset.copy].url);
    toast(ok ? "Link copied" : "Could not copy. Copy it manually.");
  }

  async function onCopyAll() {
    const text = state.links.map((l) => `${l.name}: ${l.url}`).join("\n");
    toast((await copy(text)) ? "All links copied" : "Could not copy");
  }

  /* ---------- Reveal ---------- */
  function showReveal(data) {
    $("#reveal-event").textContent = data.e;
    $("#reveal-title").textContent = `Hi ${data.g}!`;
    $("#reveal-name").textContent = data.r;
    const details = [data.b && `Budget: ${data.b}`, data.d && `Exchange on ${formatDate(data.d)}`].filter(Boolean);
    $("#reveal-details").textContent = details.join(" · ");
    $("#reveal-details").hidden = details.length === 0;
    $("#reveal-wish").textContent = data.w ? `Their wish list: ${data.w}` : "";
    $("#reveal-wish").hidden = !data.w;
    $("#reveal-btn").hidden = false;
    $("#reveal-result").hidden = true;
    showView("reveal");
  }

  function onRevealClick() {
    $("#reveal-btn").hidden = true;
    $("#reveal-result").hidden = false;
  }

  /* ---------- Router ---------- */
  function route() {
    const match = location.hash.match(/^#\/reveal\/(.+)$/);
    if (!match) return showView("setup");
    const data = SS.codec.decode(match[1]);
    if (data) showReveal(data); else showView("setup");
  }

  /* ---------- Init ---------- */
  function init() {
    for (let i = 0; i < MIN_PEOPLE; i++) addParticipant();

    $("#add-participant").addEventListener("click", addParticipant);
    el.participants.addEventListener("input", refreshExclusionSelects);
    el.participants.addEventListener("click", onRemoveParticipant);
    el.participants.addEventListener("keydown", onParticipantKeydown);
    $("#add-exclusion").addEventListener("click", addExclusion);
    el.form.addEventListener("submit", onSubmit);
    el.links.addEventListener("click", onLinksClick);
    $("#copy-all").addEventListener("click", onCopyAll);
    $("#start-over").addEventListener("click", () => { location.hash = ""; showView("setup"); });
    $("#reveal-btn").addEventListener("click", onRevealClick);
    window.addEventListener("hashchange", route);
    route();
  }

  init();
})();
