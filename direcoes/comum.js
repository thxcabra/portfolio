// Os dados de verdade (data.js), num formato curto, para os protótipos.
import { DATA } from '../data.js';
const nomes = { 0: 'Magnifyer', 2: 'PitchIQ', 5: 'Site da MOIC', 4: 'CallSync', 3: 'Furioso' };
export const projetos = DATA.site.order.map((i) => {
  const p = DATA.projects[i];
  return { nome: nomes[i], frase: p.pitch.pt, texto: p.text.pt, ano: p.year, shots: p.shots, link: p.links.live || p.links.repo, rotulo: p.links.live ? 'Ver no ar' : 'Ver o código' };
});
export const sobre = DATA.site.about.pt;
export const quero = DATA.site.looking.pt;
export const empregos = DATA.badges.map((b) => ({ onde: b.name, papel: b.role.pt, quando: b.period.pt, texto: b.text?.pt ?? '' }));
export const estudos = DATA.education.map((e) => ({ onde: e.name, papel: e.course.pt ?? e.course, quando: e.period.pt ?? e.period }));
export const golpes = DATA.moves.map((m) => ({ nome: m.name, nota: Math.floor(m.power / 5), texto: m.text.pt }));
export const contato = { email: DATA.contact[0].url, linkedin: DATA.contact[1].url, github: 'https://github.com/thxcabra' };
export const jogos = [...DATA.site.favorites, ...DATA.site.recommend].map((g) => g.name);
export { DATA };
