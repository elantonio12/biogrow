// Pruebas de la lógica del generador (sin WebGL): expansión, semilla,
// interpretación de la tortuga y límites de seguridad. Uso: npm test
import { expand, makeRng } from '../src/lsystem.js';
import { interpret } from '../src/turtle.js';
import { SPECIES } from '../src/species.js';

const count = (s, ch) => [...s].filter(c => c === ch).length;
const out = [];

// P1: expansión del Árbol 3D (Tabla 1 del documento)
const t = SPECIES['Árbol 3D'];
for (const n of [0, 1, 2, 3, 6]) {
  const s = expand(t.axiom, t.rules, n);
  out.push(['P1', n, s.length, count(s, 'F'), count(s, 'A')]);
}
// P2: reproducibilidad con semilla (estocástica)
const h = SPECIES['Hierba estocástica'];
const g = (seed) => expand(h.axiom, h.rules, 5, { rng: makeRng(seed) });
out.push(['P2', 'misma semilla igual', g(7) === g(7)]);
out.push(['P2', 'semillas distintas distintas', g(7) !== g(8)]);
// P3: segmentos por especie e iteración
for (const [name, sp] of Object.entries(SPECIES)) {
  for (const it of [sp.iterations - 1, sp.iterations, sp.maxIterations]) {
    try {
      const str = expand(sp.axiom, sp.rules, it);
      const r = interpret(str, { angle: sp.angle, length: 1, shrink: sp.shrink, tropism: sp.tropism });
      out.push(['P3', name, it, str.length, r.segments.length, r.leaves.length]);
    } catch (e) { out.push(['P3', name, it, 'ERROR', e.message]); }
  }
}
// P4: límites de seguridad
try { expand('F', { F: 'FFFFFFFFFF' }, 8); out.push(['P4', 'sin error']); }
catch (e) { out.push(['P4', e.message]); }
try { interpret('F'.repeat(300000), {}); out.push(['P4b', 'sin error']); }
catch (e) { out.push(['P4b', e.message]); }
// P5: puntas sostenidas por la raíz = número de puntas
const r5 = interpret(expand(t.axiom, t.rules, 4), { angle: 30, length: 1 });
out.push(['P5', 'tips raiz', r5.segments[0].tips, 'puntas', r5.segments.filter(s => s.tip).length]);
// P6: probabilidad de ramificación
const full = expand(t.axiom, t.rules, 5, { branchProb: 1 });
const half = expand(t.axiom, t.rules, 5, { branchProb: 0.5, rng: makeRng(3) });
out.push(['P6', 'F con p=1', count(full, 'F'), 'F con p=0.5', count(half, 'F')]);
// P7: determinismo geométrico (misma cadena => mismas matrices)
const a = interpret(full, { angle: 30, length: 1, seed: 5 });
const b = interpret(full, { angle: 30, length: 1, seed: 5 });
out.push(['P7', a.segments.every((s, i) => s.matrix.equals(b.segments[i].matrix))]);

for (const o of out) console.log(o.join(' | '));
