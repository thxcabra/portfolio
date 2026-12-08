// One stroke for the whole page. It leaves the goat's shirt and becomes, place by place, the half-court line, the
// halfway line, a call's sound wave, a speech bubble, the line the photos hang from, the timeline, the ring around
// the d20, the GBA's link cable and the ground under the goat. Each [data-trace] host draws its own piece: every
// piece comes in at the top and goes out at the bottom at the same x, so they read as one. It draws with the scroll.
const ring = (x, cy, r, h) => `M${x} 0V${cy - r}A${r} ${r} 0 1 1 ${x} ${cy + r}A${r} ${r} 0 1 1 ${x} ${cy - r}V${h}`;
const SHAPES = {
  start: ({ x, h, at }) => `M${x} ${at('.goat').b - 8}V${h}`,
  court: ({ x, w, h, wide }) => (wide ? ring(x, h / 2, 6 * Math.max(w / 94, h / 50), h) : ''),
  pitch: ({ x, w, h, wide }) => (wide ? ring(x, h / 2, 9.15 * Math.max(w / 105, h / 68), h) : ''),
  wave: ({ x, w, h, at }) => {
    const b = at('.wave'), mid = (b.t + b.b) / 2, n = Math.round(w / 16);
    let d = `M${x} 0V${b.t}H-20V${mid}`;
    for (let i = 0; i <= n; i++) d += `L${(i / n) * w} ${mid + (i % 2 ? 1 : -1) * (b.b - b.t) * 0.42 * Math.abs(Math.sin(i * 0.37) * Math.sin(i * 0.091 + 0.5))}`;
    return `${d}L${w + 20} ${mid}V${b.b}H${x}V${h}`;
  },
  bubble: ({ x, h, at, wide }) => {
    const q = at('blockquote'), t = q.t - 34, b = q.b + 34, l = q.l - 36;
    return wide ? `M${x} 0V${t}H${q.r + 36}V${b}H${x + 90}L${x} ${b + 80}V${b}H${l}V${t}H${x}M${x} ${b + 80}V${h}`
      : `M${x} 0V${t}H${q.r + 8}V${b}H${x + 40}L${x} ${b + 34}V${t}M${x} ${b + 34}V${h}`;
  },
  photos: ({ x, w, h, at }) => {
    const p = at('.polaroids'), y = p.t + 4;
    return `M${x} 0V${y - 20}Q${(x + w) / 2} ${y + 34} ${w + 20} ${y - 30}V${p.b + 46}H${x}V${h}`;
  },
  dice: ({ x, h, at, wide }) => {
    if (!wide) return '';
    const d = at('.dice'), cx = (d.l + d.r) / 2, cy = (d.t + d.b) / 2, r = (d.r - d.l) / 2 + 14;
    return `M${x} 0V${cy}H${cx - r}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}M${x} ${cy}V${h}`;
  },
  cable: ({ x, w, h, at, wide }) => {   // into the port on the GBA's top edge, out of its bottom edge
    const g = at('.console'), gx = (g.l + g.r) / 2, top = g.t + (g.b - g.t) * 0.215, end = g.t + (g.b - g.t) * 0.822;
    return wide ? `M${x} 0C${x} ${top * 0.4} ${x + w * 0.2} ${top * 0.1} ${x + w * 0.2} ${top * 0.45}S${gx} ${top * 0.5} ${gx} ${top}M${gx} ${end}V${h}`
      : `M${x} 0V${g.t * 0.3}C${x} ${top} ${gx} ${g.t * 0.6} ${gx} ${top}M${gx} ${end}V${g.b}H${x}V${h}`;
  },
  ground: ({ x, at }) => { const g = at('.goat3d'); return `M${x} 0V${g.b - 4}H${g.r}`; },
};

export function mountTraces(still) {
  const NS = 'http://www.w3.org/2000/svg';
  const all = [...document.querySelectorAll('[data-trace]')].map((host) => {
    const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('class', 'trace');
    svg.setAttribute('aria-hidden', 'true');
    svg.append(path);
    host.append(svg);
    return { host, path, len: 0 };
  });
  const paint = () => {
    if (still) return;
    const tip = innerHeight * 0.7, end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    for (const { host, path, len } of all) {
      const b = host.getBoundingClientRect();
      path.style.strokeDashoffset = len * (1 - (end ? 1 : Math.min(1, Math.max(0, (tip - b.top) / b.height))));
    }
  };
  const build = () => {
    for (const o of all) {
      const b = o.host.getBoundingClientRect(), w = b.width, h = b.height, wide = innerWidth >= 900, x = wide ? Math.round(w / 2) : 14;
      const at = (sel) => { const r = o.host.querySelector(sel).getBoundingClientRect(); return { l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, b: r.bottom - b.top }; };
      o.path.setAttribute('d', SHAPES[o.host.dataset.trace]?.({ x, w, h, at, wide }) || `M${x} 0V${h}`);
      o.len = o.path.getTotalLength();
      if (!still) o.path.style.strokeDasharray = `${o.len} ${o.len}`;
    }
    paint();
  };
  const ro = new ResizeObserver(build);
  all.forEach(({ host }) => ro.observe(host));
  addEventListener('scroll', paint, { passive: true });
  let gone = false;
  document.fonts?.ready.then(() => { if (!gone) build(); });
  build();
  return () => { gone = true; ro.disconnect(); removeEventListener('scroll', paint); };
}
