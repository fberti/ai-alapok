// A 12. fejezet (a 2026. december 5-i zárthelyi kidolgozása) generált ábráinak és táblázatainak előállítása a tesztelt modellekből.
// Használat a projekt gyökeréből: node eszkozok/12-abrak.cjs [sablon] [kimenet]
// Alapértelmezés: eszkozok/12-sablon.html → fejezetek/12-zh-2026.html
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const S = require(path.join(ROOT, 'assets/js/search.js'));
const Z = require(path.join(ROOT, 'assets/js/zh.js'));
const {ZH} = S;
const F = {};
const sub = (t, id) => { const l = S.labels(t.nodes)[id]; return S.esc(l.name) + (l.index === null ? '' : `<sub>${l.index}</sub>`); };
const hOf = (t, id, heur) => heur[t.nodes[id].state] ?? 0;
/** Egy frontelem: csak név és útköltség (g), vagy g+h=f. */
function item(t, id, mode, heur) {
  const n = t.nodes[id];
  if (mode === 'g') return `${sub(t, id)} (${n.cost})`;
  if (mode === 'f') return `${sub(t, id)} (${n.cost}+${hOf(t, id, heur)}=${n.cost + hOf(t, id, heur)})`;
  return sub(t, id);
}
const list = (t, ids, mode, heur) => (ids.length ? ids.map((i) => item(t, i, mode, heur)).join(', ') : '–');
const heads = {'': 'A front utána (elöl a következő választás)', g: 'A front utána (útköltség)', f: 'A front utána (g+h=f), rendezve'};

/** Lépésenkénti fronttáblázat. */
function frontTable(t, {id, caption, mode = '', heur = {}}) {
  let rows = `<tr><td>0.</td><td>–</td><td>${list(t, t.initialFront, mode, heur)}</td><td>A front a Start állapot.</td></tr>`;
  t.steps.forEach((s, i) => {
    let note;
    if (s.goal && t.nodes[s.visit].status === 'goal') note = '<strong>Cél, megállunk.</strong>';
    else if (s.children.length) note = `Új: ${s.children.map((c) => sub(t, c)).join(', ')}.`;
    else note = 'Nincs új gyereke, zsákutca.';
    rows += `<tr><td>${i + 1}.</td><td>${item(t, s.visit, mode, heur)}</td><td>${list(t, s.front, mode, heur)}</td><td>${note}</td></tr>`;
  });
  return `<div class="u-table-wrap"><table class="u-table u-table-trace" id="${id}"><caption>${caption}</caption><thead><tr><th>Lépés</th><th>Belépünk</th><th>${heads[mode]}</th><th>Mi történt?</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
const fig = (id, svg, cap) => `<figure class="u-plot u-tree" id="${id}"><div class="u-scroll">${svg}</div><figcaption>${cap}</figcaption></figure>`;
const run = (strategy, heur) => S.search(ZH.adj, 'S', 'G', {strategy, heur, order: 'abc', tie: 'abc'});
const pathText = (t) => t.path.join(' → ');

/* A 7. feladat gráfja: azonos a 2025-ös minta-zh 8. feladatának gráfjával */
F['z26-map'] = `<div class="u-scroll">${S.graphSvg(ZH, {id: 'z26-g', title: 'A 2026-os zh 7. feladatának gráfja: S-ből G-be, 13 csomópont, 19 irányított, súlyozott él, a csomópontokban a becslés', heur: ZH.heur})}</div>`;

/* (a) mélységi keresés */
const tD = run('dfs');
F['z26-dfs-tree'] = fig('z26-dfs-fa', S.treeSvg(tD, {id: 'z26-dfs-t', title: 'A 7(a) feladat mélységi keresőfája ABC-sorrenddel, belelépéskori célteszttel', gap: 60, showCost: true}),
  `Mélységi keresőfa ABC-sorrenddel és belelépéskori célteszttel. A csomópont alatt a belelépés sorszáma (#) és az útköltség. A három G a feltárás sorrendjében kap indexet: G<sub>1</sub> a C, G<sub>2</sub> az E, G<sub>3</sub> a V gyereke. A kiemelt út ${pathText(tD)}, költsége ${tD.cost}.`);
F['z26-dfs-table'] = frontTable(tD, {id: 'z26-dfs-front', caption: 'A mélységi keresés frontja lépésenként. Az új gyerekek ABC-sorrendben a front elejére kerülnek; mindig az első elembe lépünk. A célt belelépéskor ellenőrizzük.'});
F['z26-dfs-path'] = `${pathText(tD)}, költsége ${tD.cost}`;
F['z26-dfs-front'] = list(tD, tD.front, '');
F['z26-dfs-visits'] = String(tD.visits);

/* (b) A* */
const tA = run('astar', ZH.heur);
F['z26-astar-tree'] = fig('z26-astar-fa', S.treeSvg(tA, {id: 'z26-astar-t', title: 'A 7(b) feladat A*-keresőfája g+h=f értékekkel', gap: 62, heur: ZH.heur}),
  `Az A* keresőfája ABC-döntetlenfeloldással és belelépéskori célteszttel. A csomópont alatt g + h = f, alatta a belelépés sorszáma. Az ismételt állapotok indexe a feltárás sorrendje: C<sub>1</sub> a B, C<sub>2</sub> a D gyereke; Y<sub>1</sub> az S, Y<sub>2</sub> az X gyereke. A kiemelt út ${pathText(tA)}, költsége ${tA.cost}.`);
F['z26-astar-table'] = frontTable(tA, {id: 'z26-astar-front', mode: 'f', heur: ZH.heur, caption: 'Az A* frontja lépésenként, f szerint rendezve; egyenlő f esetén az ABC dönt (a 2. lépésben B a D előtt, a végén C<sub>2</sub> a W előtt). A cél kiválasztásakor állunk meg.'});
F['z26-astar-path'] = `${pathText(tA)}, költsége ${tA.cost}`;
F['z26-astar-front'] = list(tA, tA.front, 'f', ZH.heur);
F['z26-astar-visits'] = String(tA.visits);

/* A* elfogadható becsléssel (h(W) = 2) */
const fixHeur = {...ZH.heur, W: 2};
const tF = run('astar', fixHeur);
F['z26-fix-table'] = frontTable(tF, {id: 'z26-javitott-front', mode: 'f', heur: fixHeur, caption: `Ugyanez h(W) = 2 elfogadható becsléssel. A V kiterjesztése után a W (15 + 2 = 17) megelőzi a G-t (18), és a keresés az optimális, ${tF.cost} költségű ${pathText(tF)} utat adja.`});
F['z26-fix-path'] = `${pathText(tF)}, költsége ${tF.cost}`;

/* A 8. feladat: egy generáció egy táblázatban */
{
  const names = ['C₁', 'C₂', 'C₃', 'C₄'];
  const pop = ['DEF', 'AE', 'ABCEG', 'AFH'].map(Z.encode);
  const kids = [pop[0].slice(0, 3) + pop[1].slice(3), pop[1].slice(0, 3) + pop[0].slice(3)];
  const all = [...pop, ...kids].map((bits, i) => { const l = Z.lamps(bits); return {name: i < 4 ? names[i] : ['C₅', 'C₆'][i - 4], bits, ...l, fit: l.fitness}; });
  const rows = all.map((e) => `<tr><td>${e.name}</td><td><code>${e.bits}</code></td><td>${e.on.join(', ')}</td><td>${e.bright}</td><td>${e.energy}${e.energy > 20 ? ' &gt; 20' : ''}</td><td><strong>${e.fit}</strong></td></tr>`).join('');
  F['z26-ga-table'] = `<div class="u-table-wrap"><table class="u-table u-table-num" id="z26-ga-tabla"><caption>A négy egyed és a két utód egy táblázatban. A fitnesz a fényerő, ha az energia legfeljebb 20; különben 0.</caption><thead><tr><th>Egyed</th><th>Kromoszóma (A…H)</th><th>Ég</th><th>Fényerő</th><th>Energia</th><th>Fitnesz</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  const ranked = [...all].sort((a, b) => b.fit - a.fit);
  F['z26-ga-rank'] = `<div class="u-table-wrap"><table class="u-table u-table-num" id="z26-ga-rangsor"><caption>A hat egyed fitnesz szerinti rangsora. A kiemelt első három az elit; a többi közül rangsor alapú túlélésnél a legjobb helyezésűnek, C₂-nek van a legtöbb esélye.</caption><thead><tr><th>Hely</th><th>Egyed</th><th>Kromoszóma</th><th>Fitnesz</th></tr></thead><tbody>${ranked.map((e, i) => `<tr${i < 3 ? ' class="u-row-hit"' : ''}><td>${i + 1}.</td><td>${e.name}</td><td><code>${e.bits}</code></td><td>${e.fit}</td></tr>`).join('')}</tbody></table></div>`;
}

const tpl = process.argv[2] || path.join(__dirname, '12-sablon.html');
const out = process.argv[3] || path.join(ROOT, 'fejezetek/12-zh-2026.html');
const src = fs.readFileSync(tpl, 'utf8');
const html = src.replace(/<!--@([a-z0-9-]+)-->/g, (m, k) => { if (!(k in F)) throw new Error('Hiányzó darab: ' + k); return F[k]; });
const left = Object.keys(F).filter((k) => !src.includes(`<!--@${k}-->`));
if (left.length) console.error('Fel nem használt darabok:', left.join(', '));
fs.writeFileSync(out, html);
console.log('kész', out, html.length);
