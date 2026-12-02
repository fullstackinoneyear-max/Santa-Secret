/* Decorative falling snow. Disabled when the user prefers reduced motion. */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = SS.utils.$("#snow");
  const ctx = canvas.getContext("2d");
  let flakes = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor(canvas.width / 14));
    flakes = Array.from({ length: count }, () => newFlake(true));
  }

  function newFlake(randomY) {
    return {
      x: Math.random() * canvas.width,
      y: randomY ? Math.random() * canvas.height : -10,
      r: Math.random() * 2.5 + 0.8,
      speed: Math.random() * 0.8 + 0.3,
      drift: Math.random() * 0.6 - 0.3
    };
  }

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    flakes.forEach((f, i) => {
      f.y += f.speed;
      f.x += f.drift;
      if (f.y > canvas.height) flakes[i] = newFlake(false);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  resize();
  frame();
})();
