#!/usr/bin/env node
/**
 * Chile dibujado solo con las municipalidades del Índice de la Web Chilena: un
 * punto por comuna, más claro mientras mejor es la nota de su sitio. Los puntos aparecen una vez, de Arica a Cabo de
 * Hornos. El contorno va tenue: el país lo dibujan los datos.
 *
 * Datos: fuente/municipalidades.json (nota de la edición de diciembre de 2026; coordenadas de Wikidata, CC0).
 * Uso: FUENTES=<carpeta con Inter-400.ttf y Inter-600.ttf> node fuente/mapa.mjs   (requiere opentype.js)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const fuente = (w) => opentype.parse(readFileSync(join(process.env.FUENTES, `Inter-${w}.ttf`)).buffer);
const [f400, f600] = [fuente(400), fuente(600)];
const trazo = (f, t, x, y, tam, alinear = "inicio") => f.getPath(t, alinear === "fin" ? x - f.getAdvanceWidth(t, tam) : x, y, tam).toPathData(1);

const todos = JSON.parse(readFileSync(join(RAIZ, "fuente", "municipalidades.json"), "utf8"));
// Rapa Nui y Juan Fernández quedan fuera del dibujo: a escala, estirarían el mapa al doble de ancho.
const puntos = todos.filter((p) => p.lon > -76);

const TEMAS = {
    oscuro: { escala: ["#2b6a63", "#2f8f85", "#3bb3a5", "#5eead4", "#c9fbf3"], sin: "#4a5862", texto: "#8b98a1", tierra: "rgba(94,234,212,.04)", costa: "rgba(201,251,243,.16)" },
    claro: { escala: ["#c4e8e1", "#86cfc3", "#3fa89a", "#147a6f", "#0b4f49"], sin: "#b8c2c8", texto: "#57636b", tierra: "rgba(15,118,110,.04)", costa: "rgba(11,79,73,.2)" },
};
const TRAMOS = [55, 62, 69, 76]; // cortes de la nota: 5 tonos con cantidades parecidas en cada uno
const tono = (nota) => TRAMOS.filter((t) => nota >= t).length;

// Chile de pie, como en los mapas del colegio, al costado del texto (README: align="right"). A escala real es una
// línea: el ancho este-oeste va exagerado ×1,5. El contorno (Natural Earth, dominio público) va tenue, solo para
// reconocer el país; lo que importa son los puntos.
const EXAGERA = 1.5, K = Math.cos((36 * Math.PI) / 180) * EXAGERA;
const costa = JSON.parse(readFileSync(join(RAIZ, "fuente", "chile.json"), "utf8"));
const todas = costa.flat();
const NORTE = Math.max(...todas.map((c) => c[1])), SUR = Math.min(...todas.map((c) => c[1]));
const OESTE = Math.min(...todas.map((c) => c[0])), ESTE = Math.max(...todas.map((c) => c[0]));
const W = 300, mx = 10, arriba = 12, abajo = 44;
const px = (W - 2 * mx) / ((ESTE - OESTE) * K);
const H = Math.ceil(arriba + (NORTE - SUR) * px + abajo);
const x = (lon) => mx + (lon - OESTE) * K * px;
const y = (lat) => arriba + (NORTE - lat) * px;

/** El contorno como un solo path: sin islotes de menos de 2 px y sin vértices a menos de 0,8 px del anterior. */
function contorno() {
    return costa.map((anillo) => {
        const pts = anillo.map(([lo, la]) => [x(lo), y(la)]);
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        if (Math.max(...xs) - Math.min(...xs) < 2 && Math.max(...ys) - Math.min(...ys) < 2) return "";
        const out = [pts[0]];
        for (const p of pts) { const q = out[out.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 0.8) out.push(p); }
        return out.length < 3 ? "" : `M${out.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z`;
    }).join("");
}

function mapa(tema) {
    const c = TEMAS[tema];
    const circulos = puntos.map((p) => {
        const cx = x(p.lon).toFixed(1), cy = y(p.lat).toFixed(1), ret = ((NORTE - p.lat) * 0.06).toFixed(2);
        const forma = p.nota == null
            ? `<circle cx="${cx}" cy="${cy}" r="2.2" fill="none" stroke="${c.sin}" stroke-width="1"/>`
            : `<circle cx="${cx}" cy="${cy}" r="2.8" fill="${c.escala[tono(p.nota)]}"/>`;
        return `<g style="animation-delay:${ret}s"><title>${p.comuna}${p.nota == null ? ": sin nota" : `: ${p.nota}`}</title>${forma}</g>`;
    }).join("");
    const base = H - 14, l0 = mx + 40;
    const leyenda = c.escala.map((col, i) => `<circle cx="${l0 + i * 14}" cy="${base - 4.5}" r="4.5" fill="${col}"/>`).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Mapa de Chile con las ${puntos.length} municipalidades continentales, cada una con el color de la nota de su sitio en el Índice de la Web Chilena">
<style>g{opacity:0;animation:sale .7s cubic-bezier(.2,.7,.3,1) forwards;transform-box:fill-box;transform-origin:center}
@keyframes sale{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){g{opacity:1;animation:none}}</style>
<path d="${contorno()}" fill="${c.tierra}" stroke="${c.costa}" stroke-width="1" stroke-linejoin="round"/>
${circulos}
<path fill="${c.texto}" d="${trazo(f600, "Arica", x(-70.3) - 12, y(-18.48) + 5, 14, "fin")}"/>
<path fill="${c.texto}" d="${trazo(f600, "Cabo de Hornos", x(-67.6) - 14, y(-55.6) + 5, 14, "fin")}"/>
<path fill="${c.texto}" d="${trazo(f400, "peor", l0 - 9, base, 13, "fin")}"/>
${leyenda}
<path fill="${c.texto}" d="${trazo(f400, "mejor", l0 + 4 * 14 + 9, base, 13)}"/>
</svg>
`;
}

for (const tema of Object.keys(TEMAS)) writeFileSync(join(RAIZ, "assets", `chile-${tema}.svg`), mapa(tema));
console.log(`mapa: ${puntos.length} municipalidades dibujadas (${todos.length - puntos.length} insulares fuera)`);
