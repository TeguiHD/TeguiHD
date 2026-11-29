/** La marca de nicoholas.dev para el perfil: colores por tema y la «n.» del sitio (src/app/icon.svg). */
export const TEMAS = {
    oscuro: {
        fondo: ["#07080c", "#0c1b20", "#15574f"],
        brillo: "#0b3a5a",
        tinta: "#f5f8fa",
        suave: "#9fb0b8",
        acento: "#5eead4",
        frase: "#a7f3e8",
        particulas: ["#f5f8fa", "#5eead4", "#7dd3fc"],
        linea: "rgba(245,248,250,.14)",
        vacio: "rgba(245,248,250,.16)",
    },
    claro: {
        fondo: ["#ffffff", "#f1f7f5", "#cdeee7"],
        brillo: "#cfe3f3",
        tinta: "#0b1418",
        suave: "#4b5b63",
        acento: "#0d9488",
        frase: "#0f766e",
        particulas: ["#0b1418", "#0d9488", "#0369a1"],
        linea: "rgba(11,20,24,.14)",
        vacio: "rgba(11,20,24,.14)",
    },
};

/** Generador pseudoaleatorio con semilla: el mismo dibujo en cada corrida (sin cambios fantasma en git). */
export function azar(semilla) {
    let a = semilla >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export const SIN_MOVIMIENTO = "@media (prefers-reduced-motion: reduce){*{animation:none!important}}";
