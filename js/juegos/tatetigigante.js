// ==================== TA-TE-TI GIGANTE ====================
// Nueve ta-te-tis dentro de uno grande. La casilla donde jugás decide en
// qué tablerito tiene que jugar el otro. Ganás un tablerito con tres en
// línea; ganás la partida con tres tableritos en línea.
// Estado: celdas (81: tablero*9 + casilla), ganados (9), activo (0..8 o -1 = cualquiera).
const LINEAS_TTG = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
function lineaTTG(arr, q) { return LINEAS_TTG.find(l => l.every(i => arr[i] === q)) || null; }
function libresTTG(e) {
    const res = [];
    for (let b = 0; b < 9; b++) {
        if (e.ganados[b] || (e.activo !== -1 && e.activo !== b)) continue;
        for (let i = 0; i < 9; i++) if (!e.celdas[b * 9 + i]) res.push(b * 9 + i);
    }
    return res;
}
function aplicarTTG(e, k, q) {
    const celdas = [...e.celdas], ganados = [...e.ganados];
    celdas[k] = q;
    const b = Math.floor(k / 9), i = k % 9;
    const sub = celdas.slice(b * 9, b * 9 + 9);
    if (lineaTTG(sub, q)) ganados[b] = q;
    else if (sub.every(Boolean)) ganados[b] = 'empate';
    const activo = ganados[i] ? -1 : i;
    return { celdas, ganados, activo, ultima: k };
}

const TTG = JuegoTurnos.crear({
    id: 'tatetigigante',
    emojiListo: '#️⃣',
    intro: 'Nueve ta-te-tis adentro de uno grande. Donde jugás le marca al otro en qué tablerito le toca. Ganá tres tableritos en línea.',
    inicial: () => ({ celdas: new Array(81).fill(null), ganados: new Array(9).fill(null), activo: -1, ultima: null, linea: null, turno: 'nico' }),
    textoTurno: (e) => e.activo === -1 ? '🎯 Tu turno: jugá en cualquier tablerito' : '🎯 Tu turno: jugá en el tablerito que brilla',
    render(e, c) {
        const libres = new Set(c.miTurno ? libresTTG(e) : []);
        const simb = (q) => q === 'nico' ? '<span class="ttg-x">✕</span>' : q === 'carito' ? '<span class="ttg-o">◯</span>' : '';
        let h = '<div class="ttg-grande">';
        for (let b = 0; b < 9; b++) {
            const activo = e.fase === 'jugando' && !e.ganados[b] && (e.activo === -1 || e.activo === b);
            const g = e.ganados[b];
            h += `<div class="ttg-chico ${activo ? 'activo' : ''} ${g ? 'ganado g-' + g : ''} ${(e.linea || []).includes(b) ? 'ttg-linea' : ''}">`;
            for (let i = 0; i < 9; i++) {
                const k = b * 9 + i, x = e.celdas[k];
                h += `<div class="ttg-celda ${libres.has(k) ? 'libre' : ''} ${e.ultima === k ? 'ultima' : ''}" ${libres.has(k) ? `onclick="jugarTTG(${k})"` : ''}>${simb(x)}</div>`;
            }
            if (g) h += `<div class="ttg-gran-simb">${g === 'empate' ? '🤝' : simb(g)}</div>`;
            h += '</div>';
        }
        return h + `</div><div class="texto-tenue texto-centro" style="margin-top:8px;font-size:0.8rem;">${simb('nico')} ${nombreJugador('nico')} · ${simb('carito')} ${nombreJugador('carito')}</div>`;
    },
    compu: {
        paso(e, bot, yo) {
            if (e.fase !== 'jugando' || e.turno !== bot) return null;
            const k = mejorTTG(e, bot, yo);
            return k == null ? null : () => jugarTTG(k);
        }
    }
});

async function jugarTTG(k) {
    vibrarJ(10);
    const res = await TTG.jugar((e) => {
        if (!libresTTG(e).includes(k)) return null;
        const n = aplicarTTG(e, k, miIdentidad);
        const linea = lineaTTG(n.ganados, miIdentidad);
        if (linea) return { ...n, linea, ganador: miIdentidad, motivo: '¡Tres tableritos en línea!' };
        const quedan = n.ganados.some(g => !g);
        if (!quedan || !libresTTG(n).length) {
            const cn = n.ganados.filter(g => g === 'nico').length, cc = n.ganados.filter(g => g === 'carito').length;
            return { ...n, ganador: cn === cc ? 'empate' : cn > cc ? 'nico' : 'carito', motivo: `Sin jugadas: tableritos ${nombreJugador('nico')} ${cn} – ${nombreJugador('carito')} ${cc}.` };
        }
        return { ...n, turno: miRival };
    });
    if (res && window.sfx) window.sfx.toque();
}

// Compu: gana tableritos y la partida si puede, bloquea, y evita mandar
// al otro a un tablerito donde gana o a uno cerrado (le daría vía libre).
function mejorTTG(e, bot, yo) {
    const libres = libresTTG(e);
    if (!libres.length) return null;
    let mejor = null, mejorP = -Infinity;
    libres.forEach(k => {
        const n = aplicarTTG(e, k, bot), b = Math.floor(k / 9), i = k % 9;
        let p = Math.random() * 2;
        if (lineaTTG(n.ganados, bot)) p += 10000;
        if (n.ganados[b] === bot && !e.ganados[b]) p += 120;
        // ¿El otro ganaba este tablerito acá?
        const sub = [...e.celdas.slice(b * 9, b * 9 + 9)]; sub[i] = yo;
        if (lineaTTG(sub, yo)) p += 90;
        if (i === 4) p += 6; else if ([0, 2, 6, 8].includes(i)) p += 3;
        if (b === 4) p += 3;
        // A dónde mando al otro
        if (n.activo === -1) p -= 40;
        else {
            const dest = n.celdas.slice(n.activo * 9, n.activo * 9 + 9);
            const puedeGanar = dest.some((x, j) => { if (x) return false; const t = [...dest]; t[j] = yo; return !!lineaTTG(t, yo); });
            if (puedeGanar) { p -= 70; const g2 = [...n.ganados]; g2[n.activo] = yo; if (lineaTTG(g2, yo)) p -= 5000; }
        }
        if (p > mejorP) { mejorP = p; mejor = k; }
    });
    return mejor;
}
