// The opening: João's goat twice in the same place, his brush drawing and his pixel art, lined up by the
// glasses. The pointer swaps one for the other on the pixel art's own grid; left alone, the patch wanders.
const P = 10.3, COL = 3, ROW = 1, W = 500, H = 551;   // a pixel of the pixel art, and where it starts, in the drawing's units
const WHITE = [   // the drawing is only lines: its inside, painted white, so it stands in front of the name
  [[110, 62], [300, 108], [304, 285], [246, 337], [125, 308], [98, 272], [105, 90]],
  [[97, 298], [318, 305], [372, 540], [372, 551], [8, 551], [12, 525]],
  [[14, 94], [108, 112], [95, 146]], [[300, 112], [360, 94], [304, 148]],
];
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export function mountGoat(canvas, still) {
  const g = canvas.getContext('2d');
  canvas.width = W * 2;
  canvas.height = H * 2;
  let raf = 0, on = true, gone = false, mx = 0, my = 0, moved = -1e9;
  const point = (e) => {
    const b = canvas.getBoundingClientRect();
    [mx, my, moved] = [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H, performance.now()];
  };
  addEventListener('pointermove', point, { passive: true });
  const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
  seen.observe(canvas);
  Promise.all([load('assets/site/goat-ink.png'), load('assets/site/goat-pixel.png')]).then(([ink, pix]) => {
    const C = Math.ceil(W / P), R = Math.ceil(H / P), heat = new Float32Array(C * R);
    const draw = (t) => {
      if (gone) return;
      if (!still) raf = requestAnimationFrame(draw);
      if (!on) return;
      const idle = t - moved > 2500, x = idle ? 205 + Math.sin(t / 1300) * 95 : mx, y = idle ? 190 + Math.cos(t / 1700) * 110 : my;
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#fff';
      for (const shape of WHITE) { g.beginPath(); shape.forEach(([a, b]) => g.lineTo(a, b)); g.fill(); }
      g.imageSmoothingEnabled = true;
      g.drawImage(ink, 0, 0);
      g.imageSmoothingEnabled = false;
      for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
        const k = j * C + i, near = Math.hypot((i + 0.5) * P - x, (j + 0.5) * P - y) < 72 + ((i * 7 + j * 13) % 5) * 7;
        heat[k] = still ? Number(i < C * 0.4) : near ? 1 : Math.max(0, heat[k] - 0.012);
        if (heat[k] < 0.3) continue;
        g.clearRect(i * P, j * P, P + 0.3, P + 0.3);
        const sx = i - COL, sy = j - ROW;
        if (sx >= 0 && sy >= 0 && sx < pix.width && sy < pix.height) g.drawImage(pix, sx, sy, 1, 1, i * P, j * P, P + 0.3, P + 0.3);
      }
      canvas.dataset.ready = '';
    };
    raf = requestAnimationFrame(draw);
  }).catch(() => { /* the name is still there */ });
  return () => { gone = true; cancelAnimationFrame(raf); removeEventListener('pointermove', point); seen.disconnect(); };
}
