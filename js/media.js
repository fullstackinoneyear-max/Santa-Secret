/* Lazy YouTube player for media cards.
   To turn a card into an embedded video, put the video ID in its data-video-id attribute.
   Nothing from YouTube loads until the visitor presses play, so pages stay light. */
(function () {
  document.querySelectorAll(".media-card__player").forEach((player) => {
    const id = (player.dataset.videoId || "").trim();
    if (!id) return;

    const safeId = encodeURIComponent(id);
    player.style.backgroundImage = `url(https://i.ytimg.com/vi/${safeId}/hqdefault.jpg)`;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "media-card__play";
    button.setAttribute("aria-label", `Play ${player.dataset.title}`);
    button.textContent = "▶";
    button.addEventListener("click", () => loadVideo(player, safeId), { once: true });
    player.replaceChildren(button);
  });

  function loadVideo(player, safeId) {
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0`;
    frame.title = player.dataset.title;
    frame.allow = "autoplay; encrypted-media; picture-in-picture";
    frame.allowFullscreen = true;
    player.style.backgroundImage = "none";
    player.replaceChildren(frame);
  }
})();
