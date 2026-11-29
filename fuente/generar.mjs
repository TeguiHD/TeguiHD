#!/usr/bin/env node
/**
 * Dibuja las piezas fijas del perfil: cabecera, cifras y tecnologías, en tema oscuro y claro.
 * El texto va convertido a trazos (Inter) para que se vea igual en cualquier equipo: GitHub muestra los SVG como
 * imágenes y no carga fuentes. Las animaciones son CSS dentro del SVG y respetan «reducir movimiento».
 *
 * Uso: FUENTES=<carpeta con Inter-400/600/700.ttf> TECNOLOGIAS=<ruta a tecnologias.ts> node fuente/generar.mjs
 * (requiere opentype.js; solo se corre a mano cuando cambia el diseño o los datos).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import { TEMAS, azar, SIN_MOVIMIENTO } from "./marca.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const FUENTES = process.env.FUENTES;
const pesos = Object.fromEntries([400, 600, 700].map((w) => [w, opentype.parse(readFileSync(join(FUENTES, `Inter-${w}.ttf`)).buffer)]));

/** Texto como trazo. alinear: "inicio" | "centro". Devuelve {d, ancho}. */
function texto(cadena, { x, y, tam, peso = 400, alinear = "inicio", maxAncho }) {
    const f = pesos[peso];
    let t = tam;
    if (maxAncho) while (f.getAdvanceWidth(cadena, t) > maxAncho) t -= 0.5;
    const ancho = f.getAdvanceWidth(cadena, t);
    const x0 = alinear === "centro" ? x - ancho / 2 : x;
    return { d: f.getPath(cadena, x0, y, t).toPathData(1), ancho, tam: t };
}

const guardar = (nombre, svg) => writeFileSync(join(RAIZ, "assets", nombre), svg.replace(/\n\s*/g, "\n").trim() + "\n");

// ─── Cabecera ────────────────────────────────────────────────────────────────────────────────────────────────────
const FRASES = [
    "Hago herramientas web que funcionan sin crear cuenta.",
    "Construyo sistemas para colegios, municipios y pymes.",
    "Mido 809 sitios públicos en el Índice de la Web Chilena.",
];

function cabecera(tema) {
    const c = TEMAS[tema], W = 1280, H = 420, r = azar(20261129);
    const particulas = Array.from({ length: 96 }, (_, i) => {
        const x = (r() * W).toFixed(1), y = (r() * H).toFixed(1), rad = (0.8 + r() * r() * 3.2).toFixed(2);
        const color = c.particulas[r() < 0.62 ? 0 : r() < 0.7 ? 1 : 2], op = (0.12 + r() * 0.5).toFixed(2);
        const v = 1 + Math.floor(r() * 4), dur = (16 + r() * 18).toFixed(1), ret = (-r() * 30).toFixed(1);
        return `<circle class="p v${v}" cx="${x}" cy="${y}" r="${rad}" fill="${color}" opacity="${op}" style="animation-duration:${dur}s;animation-delay:${ret}s"/>`;
    }).join("");
    const nombre = texto("Nicoholas Lopetegui", { x: 300, y: 196, tam: 74, peso: 700 });
    const cargo = texto("Desarrollador full stack en Chile", { x: 302, y: 246, tam: 30, peso: 400 });
    const frases = FRASES.map((f, i) => `<path class="f" style="animation-delay:${i * 4}s" d="${texto(f, { x: 302, y: 326, tam: 30, peso: 600, maxAncho: 900 }).d}"/>`).join("");
    const sitio = texto("nicoholas.dev", { x: W - 64, y: H - 44, tam: 20, peso: 600 });
    const sitioD = texto("nicoholas.dev", { x: W - 64 - sitio.ancho, y: H - 44, tam: 20, peso: 600 }).d;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Nicoholas Lopetegui, desarrollador full stack en Chile</title>
<desc id="d">${FRASES.join(" ")}</desc>
<style>
.p{animation:a 20s ease-in-out infinite alternate}
.v1{animation-name:v1}.v2{animation-name:v2}.v3{animation-name:v3}.v4{animation-name:v4}
@keyframes v1{to{transform:translate(26px,-18px)}}@keyframes v2{to{transform:translate(-22px,-26px)}}
@keyframes v3{to{transform:translate(18px,24px)}}@keyframes v4{to{transform:translate(-28px,14px)}}
.n{stroke-dasharray:1;stroke-dashoffset:1;animation:trazo 1.6s cubic-bezier(.6,0,.2,1) .2s forwards}
@keyframes trazo{to{stroke-dashoffset:0}}
.punto{transform-box:fill-box;transform-origin:center;animation:late 3.2s ease-in-out 1.6s infinite}
.halo{transform-box:fill-box;transform-origin:center;animation:halo 3.2s ease-in-out 1.6s infinite}
@keyframes late{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
@keyframes halo{0%,100%{opacity:.35;transform:scale(1)}50%{opacity:.8;transform:scale(1.5)}}
.f{fill:${c.frase};opacity:0;animation:frase 12s ease-in-out infinite}
@keyframes frase{0%{opacity:0;transform:translateY(10px)}5%,30%{opacity:1;transform:none}35%,100%{opacity:0;transform:translateY(-6px)}}
${SIN_MOVIMIENTO}
@media (prefers-reduced-motion: reduce){.n{stroke-dashoffset:0}.f:first-of-type{opacity:1}}
</style>
<defs>
<radialGradient id="g1" cx="82%" cy="8%" r="95%"><stop offset="0" stop-color="${c.fondo[2]}"/><stop offset=".45" stop-color="${c.fondo[1]}"/><stop offset="1" stop-color="${c.fondo[0]}"/></radialGradient>
<radialGradient id="g2" cx="4%" cy="100%" r="60%"><stop offset="0" stop-color="${c.brillo}" stop-opacity=".6"/><stop offset="1" stop-color="${c.brillo}" stop-opacity="0"/></radialGradient>
<radialGradient id="h" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${c.acento}" stop-opacity=".8"/><stop offset="1" stop-color="${c.acento}" stop-opacity="0"/></radialGradient>
<clipPath id="marco"><rect width="${W}" height="${H}" rx="28"/></clipPath>
</defs>
<g clip-path="url(#marco)">
<rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/>
${particulas}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="27" fill="none" stroke="${c.linea}" stroke-width="2"/>
<g transform="translate(78 92) scale(4.6) translate(-12 -18)">
<g fill="none" stroke="${c.tinta}" stroke-width="8.6" stroke-linecap="round">
<path class="n" pathLength="1" d="M16 44V25.5"/>
<path class="n" pathLength="1" d="M16 32.5C16 25.2 21.6 21.6 26.8 21.6 32.6 21.6 37.2 25.9 37.2 33V44" style="animation-delay:.5s"/>
</g>
<circle class="halo" cx="37.2" cy="25.6" r="5.2" fill="url(#h)"/>
<circle class="punto" cx="37.2" cy="25.6" r="2.6" fill="${c.acento}"/>
</g>
<path fill="${c.tinta}" d="${nombre.d}"/>
<path fill="${c.suave}" d="${cargo.d}"/>
${frases}
<path fill="${c.suave}" d="${sitioD}"/>
</svg>`;
}

// ─── Cifras ──────────────────────────────────────────────────────────────────────────────────────────────────────
const CIFRAS = [
    ["809", ["sitios públicos medidos en el", "Índice de la Web Chilena"]],
    ["33", ["herramientas gratis en", "nicoholas.dev, sin cuenta"]],
    ["2", ["sistemas en producción para", "un colegio y un municipio"]],
];

function cifras(tema) {
    const c = TEMAS[tema], W = 1280, H = 170, col = W / CIFRAS.length;
    const partes = CIFRAS.map(([n, lineas], i) => {
        const x = i * col + 40;
        const num = texto(n, { x, y: 74, tam: 60, peso: 700 });
        const lab = lineas.map((l, j) => `<path d="${texto(l, { x, y: 116 + j * 28, tam: 21, peso: 400 }).d}"/>`).join("");
        const sep = i ? `<line x1="${i * col}" y1="18" x2="${i * col}" y2="${H - 18}" stroke="${c.linea}" stroke-width="2"/>` : "";
        const punto = `<circle class="pt" style="animation-delay:${i * 0.9}s" cx="${x + num.ancho + 12}" cy="66" r="6" fill="${c.acento}"/>`;
        return `${sep}<path fill="${c.tinta}" d="${num.d}"/>${punto}<g fill="${c.suave}">${lab}</g>`;
    }).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${CIFRAS.map(([n, l]) => `${n} ${l.join(" ")}`).join(". ")}.">
<style>.pt{transform-box:fill-box;transform-origin:center;animation:pt 2.7s ease-in-out infinite}
@keyframes pt{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.55);opacity:.55}}${SIN_MOVIMIENTO}</style>
${partes}
</svg>`;
}

// ─── Tecnologías ─────────────────────────────────────────────────────────────────────────────────────────────────
function leerTecnologias() {
    const fuente = readFileSync(process.env.TECNOLOGIAS, "utf8");
    const lista = fuente.slice(fuente.indexOf("[", fuente.indexOf("export const tecnologias")), fuente.lastIndexOf("];") + 1);
    return Function(`"use strict";return (${lista});`)().filter((t) => t.path || t.logo);
}

function tecnologias(tema) {
    const c = TEMAS[tema], lista = leerTecnologias(), W = 1280, H = 150, paso = W / lista.length, lado = 46;
    const color = (k) => (tema === "claro" && /^#fff(fff)?$/i.test(k) ? "#0b1418" : k);
    const items = lista.map((t, i) => {
        const cx = paso * i + paso / 2;
        let icono;
        if (t.path) icono = `<g transform="translate(${cx - lado / 2} 24) scale(${lado / 24})"><path fill="${color(t.color)}" d="${t.path}"/></g>`;
        else {
            const [, , vw, vh] = t.logo.viewBox.split(/\s+/).map(Number), ancho = 62, esc = ancho / vw;
            icono = `<g transform="translate(${cx - ancho / 2} ${24 + (lado - vh * esc) / 2}) scale(${esc})">${t.logo.piezas.map((p) => `<path fill="${color(p.color)}" d="${p.d}"/>`).join("")}</g>`;
        }
        const nombre = texto(t.name, { x: cx, y: 112, tam: 17, peso: 600, alinear: "centro" });
        return `<g class="t" style="animation-delay:${(i * 0.22).toFixed(2)}s">${icono}<path fill="${c.suave}" d="${nombre.d}"/></g>`;
    }).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Tecnologías: ${lista.map((t) => t.name).join(", ")}">
<style>.t{opacity:.62;animation:ola 6s ease-in-out infinite}
@keyframes ola{0%,24%,100%{opacity:.62;transform:none}10%{opacity:1;transform:translateY(-5px)}}${SIN_MOVIMIENTO}
@media (prefers-reduced-motion: reduce){.t{opacity:1}}</style>
${items}
</svg>`;
}

for (const tema of Object.keys(TEMAS)) {
    guardar(`cabecera-${tema}.svg`, cabecera(tema));
    guardar(`cifras-${tema}.svg`, cifras(tema));
    guardar(`tecnologias-${tema}.svg`, tecnologias(tema));
}
console.log("listo: cabecera, cifras y tecnologías en los dos temas");
