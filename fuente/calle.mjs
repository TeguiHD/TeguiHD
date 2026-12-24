/* global Viaje, escenario, lienzo */
/**
 * The street at the top of the profile: the story from devnico.cl's home page, rendered frame by frame from the site's own
 * source into an animated WebP. Day for the light theme, night for the dark one, and a still for reduced motion.
 *
 *   cd <Portafolio>/APP/NEXT_APP && node <here>/fuente/calle.mjs claro|oscuro <output folder> [--prueba]
 */
import { createRequire } from "node:module";
import { resolve } from "node:path";
const pedir = createRequire(process.cwd() + "/package.json");
const { build } = pedir("esbuild"), sharp = pedir("sharp"), { chromium } = pedir("@playwright/test");
const [tema, salida, prueba] = process.argv.slice(2), ANCHO = 1200, ALTO = 440, FPS = 10;

const { outputFiles } = await build({
    stdin: { contents: `export * from "./src/modules/viaje/escenario"; export { LUGARES } from "./src/modules/viaje/maquetas"; export { hora } from "./src/modules/viaje/guion"; export { crearKit } from "./src/modules/barrio/kit"; export { crearMotorBarrio } from "./src/modules/barrio/motor";`, resolveDir: process.cwd(), loader: "ts" },
    bundle: true, format: "iife", globalName: "Viaje", write: false, alias: { "@": resolve("src") }, logLevel: "error",
}).catch((e) => { console.log(e.message); process.exit(1); });
const navegador = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const pagina = await navegador.newPage(); pagina.on("pageerror", (e) => console.log("error:", e.message));
await pagina.setContent("<!doctype html>"); await pagina.addScriptTag({ content: outputFiles[0].text });
await pagina.evaluate(() => {
    window.lienzo = document.createElement("canvas"); const motor = Viaje.crearMotorBarrio(lienzo, { conservar: true }); window.escenario = Viaje.crearEscenario(motor);
    for (const n of Viaje.ORDEN_LUGARES) { const k = Viaje.crearKit({ temporada: null }); Viaje.LUGARES[n](k); escenario.poner(n, motor.preparar(k.terminar())); }
});

/** [second, point of the story]. The three scenes run on their own clock while the camera waits. */
const RUTA = [[0, 0.16], [0.7, 0.3], [2.4, 2.06], [5.4, 2.3], [6.3, 2.95], [8.3, 3.2], [9.4, 4.02], [11.8, 4.36], [12.8, 5], [13.8, 5]];
const ESCENAS = { pedido: [2.1, 2.3], venta: [5.9, 2.7], puerta: [9.2, 2.5] }, DURA = RUTA.at(-1)[0];
const suave = (x) => x * x * (3 - 2 * x);
const punto = (t) => { const i = Math.max(1, RUTA.findIndex(([a]) => a >= t)), [a, x] = RUTA[i - 1], [b, y] = RUTA[i]; return x + (y - x) * suave((t - a) / (b - a)); };
const cuadro = (t) => pagina.evaluate((d) => {
    escenario.pintar(lienzo, { s: d.s, ramo: 1, tema: d.tema, ancho: d.ancho, alto: d.alto, dpr: 1, segundos: 2 + d.t, actos: d.actos, giro: 0, sube: 0 });
    const c = document.createElement("canvas"), g = c.getContext("2d"), n = d.tema === "claro" ? Math.min(Viaje.hora(d.s, d.tema), 1) : Viaje.hora(d.s, d.tema), a = [15, 26, 49], b = [228, 237, 239]; c.width = lienzo.width; c.height = lienzo.height;
    g.fillStyle = `rgb(${a.map((v, i) => Math.round(v * n + b[i] * (1 - n))).join()})`; g.fillRect(0, 0, c.width, c.height); g.drawImage(lienzo, 0, 0); return c.toDataURL("image/png");
}, { t, s: punto(t), tema, ancho: ANCHO, alto: ALTO, actos: Object.fromEntries(Object.entries(ESCENAS).map(([n, [desde, ritmo]]) => [n, Math.max(0, t - desde) * ritmo])) }).then((u) => Buffer.from(u.split(",")[1], "base64"));

const paso = prueba ? 1.3 : 1 / FPS, cuadros = []; for (let t = 0; t < DURA - 0.01; t += paso) cuadros.push(await cuadro(t));
if (prueba) {
    const w = 480, h = Math.round((w * ALTO) / ANCHO), cols = 3;
    await sharp({ create: { width: w * cols, height: h * Math.ceil(cuadros.length / cols), channels: 3, background: "#888" } }).composite(await Promise.all(cuadros.map(async (b, i) => ({ input: await sharp(b).resize(w, h).toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h })))).jpeg({ quality: 85 }).toFile(`${salida}/prueba-${tema}.jpg`);
} else {
    const listos = await Promise.all(cuadros.map((b) => sharp(b).resize(860).png().toBuffer()));
    const { size } = await sharp(listos, { join: { animated: true } }).webp({ quality: 44, effort: 4, loop: 0, delay: cuadros.map(() => Math.round(1000 / FPS)), minSize: true, mixed: true }).toFile(`${salida}/calle-${tema}.webp`);
    await sharp(await cuadro(11)).webp({ quality: 82 }).toFile(`${salida}/calle-${tema}-quieta.webp`);
    console.log(tema, cuadros.length, "frames", Math.round(size / 1024), "KB");
}
await navegador.close();
