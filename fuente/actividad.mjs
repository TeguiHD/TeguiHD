#!/usr/bin/env node
/**
 * Redibuja la actividad del último año como partículas (un punto por día, más grande y más brillante cuanto más
 * trabajo hubo) y actualiza el total en el README. Lo corre la acción «actividad» cada noche; también a mano:
 *   GITHUB_TOKEN=… node fuente/actividad.mjs
 * Sin dependencias: Node 20+.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { TEMAS, SIN_MOVIMIENTO } from "./marca.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const USUARIO = process.env.USUARIO ?? "TeguiHD";
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("falta GITHUB_TOKEN");

const consulta = `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount weekday}}}}}}`;
const r = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "perfil-actividad" },
    body: JSON.stringify({ query: consulta, variables: { u: USUARIO } }),
});
const datos = await r.json();
const cal = datos?.data?.user?.contributionsCollection?.contributionCalendar;
if (!cal) throw new Error(`GitHub no devolvió el calendario: ${JSON.stringify(datos).slice(0, 300)}`);

const semanas = cal.weeks, max = Math.max(1, ...semanas.flatMap((s) => s.contributionDays.map((d) => d.contributionCount)));

function dibujo(tema) {
    const c = TEMAS[tema], W = 1280, H = 230, mx = 40, my = 28, paso = (W - 2 * mx) / semanas.length, alto = (H - 2 * my) / 7;
    const columnas = semanas.map((s, i) => {
        const puntos = s.contributionDays.map((d) => {
            const cx = (mx + paso * i + paso / 2).toFixed(1), cy = (my + alto * d.weekday + alto / 2).toFixed(1);
            if (!d.contributionCount) return `<circle cx="${cx}" cy="${cy}" r="1.7" fill="${c.vacio}"/>`;
            const k = Math.log1p(d.contributionCount) / Math.log1p(max);
            return `<circle cx="${cx}" cy="${cy}" r="${(3 + 6.5 * k).toFixed(2)}" fill="${c.acento}" opacity="${(0.35 + 0.65 * k).toFixed(2)}"/>`;
        }).join("");
        return `<g class="c" style="animation-delay:${(i * 0.07).toFixed(2)}s">${puntos}</g>`;
    }).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${cal.totalContributions} contribuciones en GitHub en el último año, un punto por día">
<style>.c{transform-box:fill-box;transform-origin:center;animation:ola 7s ease-in-out infinite}
@keyframes ola{0%,20%,100%{transform:none;opacity:1}8%{transform:scale(1.12);opacity:.75}}${SIN_MOVIMIENTO}</style>
${columnas}
</svg>
`;
}

for (const tema of Object.keys(TEMAS)) writeFileSync(join(RAIZ, "assets", `actividad-${tema}.svg`), dibujo(tema));

const readme = join(RAIZ, "README.md");
const total = new Intl.NumberFormat("es-CL").format(cal.totalContributions);
writeFileSync(readme, readFileSync(readme, "utf8").replace(/<!--total-->[^<]*<!--\/total-->/, `<!--total-->${total}<!--/total-->`));
console.log(`actividad: ${cal.totalContributions} contribuciones, máximo ${max} en un día`);
