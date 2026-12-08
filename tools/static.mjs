// The page's text as plain HTML inside index.html, for search engines, link previews and browsers without
// JavaScript (main.js replaces it). Run after editing data.js: node tools/static.mjs (check.mjs warns).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DATA } from '../data.js';
import { esc } from '../logic.js';

const FILE = new URL('../index.html', import.meta.url);
const MARKS = /(<!-- static -->)[\s\S]*?(<!-- \/static -->)/;
const a = (url, label) => `<a href="${esc(url)}">${esc(label)}</a>`;
const { trainer: t, site, projects, badges, education, contact } = DATA;
const ui = site.ui.pt;

const project = (i) => {
  const p = projects[i];
  const links = [p.links.repo && a(p.links.repo, ui.code), p.links.live && a(p.links.live, ui.live)].filter(Boolean);
  return [`<h3>${esc(p.name)}</h3>`, `<p>${esc(p.pitch.pt)} ${esc(p.text.pt)}</p>`, `<p>${esc(p.stack.join(' · '))}</p>`, `<p>${links.join(' · ')}</p>`];
};
const job = (b) => [`<h3>${esc(b.name)}</h3>`, `<p>${esc(b.role.pt)} · ${esc(b.period.pt)}</p>`, `<p>${esc(b.text.pt)}</p>`];

const lines = [
  '<main class="plain">',
  `<h1>${esc(t.name)}</h1>`, `<p>${esc(t.role.pt)} · ${esc(t.location)}</p>`, `<p>${a('jogar', ui.play_long)}</p>`,
  `<h2>${esc(ui.projects)}</h2>`, ...site.order.flatMap(project),
  `<h2>${esc(ui.about)}</h2>`, ...site.about.pt.map((x) => `<p>${esc(x)}</p>`), `<p>${esc(site.looking.pt)}</p>`,
  `<h2>${esc(ui.work)}</h2>`, ...badges.flatMap(job),
  `<h2>${esc(ui.school)}</h2>`, ...education.map((e) => `<p>${esc(e.name)} · ${esc(e.course.pt)} · ${esc(e.period.pt)}</p>`),
  `<h2>${esc(ui.contact)}</h2>`, ...contact.map((c) => `<p>${a(c.url, c.label)}</p>`),
  '</main>',
];
export const withStatic = (html) => html.replace(/\r\n/g, '\n').replace(MARKS, (_, open, close) => `${open}\n  ${lines.join('\n  ')}\n  ${close}`);

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(FILE, withStatic(readFileSync(FILE, 'utf8')));
