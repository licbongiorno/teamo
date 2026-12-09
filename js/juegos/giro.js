// ==================== GIRO (cinco en línea con tableros que rotan) ====================
// Tablero de 6x6 hecho de cuatro cuadrantes de 3x3. En tu turno: 1) ponés
// una bolita en un lugar libre y 2) girás un cuadrante (cualquiera) un
// cuarto de vuelta. Gana quien arma 5 en línea. Si las dos aparecen a la
// vez al girar, es empate. Si al poner ya armaste 5, ganás sin girar.
const DIRS_GIRO = [[0, 1], [1, 0], [1, 1], [1, -1]];
function cincoGiro(t, q) {
    for (let f = 0; f < 6; f++) for (let c = 0; c < 6; c++) {
        if (t[f * 6 + c] !== q) continue;
        for (const [df, dc] of DIRS_GIRO) {
            const l = [f * 6 + c];
            let ff = f + df, cc = c + dc;
            while (ff >= 0 && ff < 6 && cc >= 0 && cc < 6 && t[ff * 6 + cc] === q && l.length < 5) { l.push(ff * 6 + cc); ff += df; cc += dc; }
            if (l.length === 5) return l;
        }
    }
    return null;
}
// q: cuadrante 0..3 (0 arriba-izq, 1 arriba-der, 2 abajo-izq, 3 abajo-der); sentido 1 horario, -1 antihorario
function girarGiro(t, q, sentido) {
    const n = [...t], f0 = q < 2 ? 0 : 3, c0 = q % 2 ? 3 : 0;
    for (let f = 0; f < 3; f++) for (let c = 0; c < 3; c++) {
        const [nf, nc] = sentido === 1 ? [c, 2 - f] : [2 - c, f];
        n[(f0 + nf) * 6 + c0 + nc] = t[(f0 + f) * 6 + c0 + c];
    }
    return n;
}

const Giro = JuegoTurnos.crear({
    id: 'giro',
    emojiListo: '🌀',
    intro: 'Tablero de 6×6 con cuatro cuadrantes que giran. En tu turno poné una bolita y después girá un cuadrante. Gana el primero en armar 5 en línea.',
    inicial: () => ({ tablero: new Array(36).fill(null), paso: 'poner', puesta: null, girado: null, linea: null, turno: 'nico' }),
    textoTurno: (e) => e.paso === 'poner' ? '🎯 Tu turno: poné una bolita' : '🌀 Ahora girá un cuadrante',
    render(e, c) {
        const poner = c.miTurno && e.paso === 'poner', girar = c.miTurno && e.paso === 'girar';
        let h = `<div class="giro-tablero ${girar ? 'girando' : ''}">`;
        for (let q = 0; q < 4; q++) {
            const f0 = q < 2 ? 0 : 3, c0 = q % 2 ? 3 : 0;
            h += `<div class="giro-cuad ${e.girado && e.girado.q === q ? 'recien g' + (e.girado.s === 1 ? 'h' : 'a') : ''}">`;
            for (let f = 0; f < 3; f++) for (let cc = 0; cc < 3; cc++) {
                const i = (f0 + f) * 6 + c0 + cc, x = e.tablero[i];
                h += `<div class="giro-hueco ${(e.linea || []).includes(i) ? 'ganadora' : ''}" ${poner && !x ? `onclick="ponerGiro(${i})"` : ''}>${x ? `<span class="giro-bola b-${x} ${e.puesta === i ? 'ultima' : ''}"></span>` : ''}</div>`;
            }
            h += '</div>';
        }
        h += '</div>';
        if (girar) h += `<div class="giro-control">${['Arriba izq.', 'Arriba der.', 'Abajo izq.', 'Abajo der.'].map((t, q) => `<div><span>${t}</span><button onclick="girarCuadGiro(${q},-1)" aria-label="Girar ${t} a la izquierda">↺</button><button onclick="girarCuadGiro(${q},1)" aria-label="Girar ${t} a la derecha">↻</button></div>`).join('')}</div>`;
        return h + `<div class="texto-tenue texto-centro" style="margin-top:8px;font-size:0.8rem;">🔵 ${nombreJugador('nico')} · 🩷 ${nombreJugador('carito')}</div>`;
    },
    compu: {
        paso(e, bot, yo) {
            if (e.fase !== 'jugando' || e.turno !== bot) return null;
            if (e.paso === 'poner') { const i = mejorPonerGiro(e.tablero, bot, yo); return i == null ? null : () => ponerGiro(i); }
            const g = mejorGiroGiro(e.tablero, bot, yo);
            return () => girarCuadGiro(g[0], g[1]);
        }
    }
});

async function ponerGiro(i) {
    vibrarJ(10);
    const res = await Giro.jugar((e) => {
        if (e.paso !== 'poner' || e.tablero[i]) return null;
        const t = [...e.tablero]; t[i] = miIdentidad;
        const l = cincoGiro(t, miIdentidad);
        if (l) return { tablero: t, puesta: i, linea: l, ganador: miIdentidad, motivo: '¡Cinco en línea sin girar!' };
        return { tablero: t, puesta: i, paso: 'girar', girado: null };
    });
    if (res && window.sfx) window.sfx.toque();
}
async function girarCuadGiro(q, s) {
    vibrarJ(14);
    const res = await Giro.jugar((e) => {
        if (e.paso !== 'girar') return null;
        const t = girarGiro(e.tablero, q, s);
        const yo = cincoGiro(t, miIdentidad), otro = cincoGiro(t, miRival);
        const base = { tablero: t, girado: { q, s }, puesta: null };
        if (yo && otro) return { ...base, linea: [...yo, ...otro], ganador: 'empate', motivo: 'Al girar aparecieron las dos líneas a la vez.' };
        if (yo) return { ...base, linea: yo, ganador: miIdentidad, motivo: '¡Cinco en línea!' };
        if (otro) return { ...base, linea: otro, ganador: miRival, motivo: '¡Ups! El giro le armó la línea al otro.' };
        if (t.every(Boolean)) return { ...base, ganador: 'empate', motivo: 'Se llenó el tablero.' };
        return { ...base, paso: 'poner', turno: miRival };
    });
    if (res && window.sfx) window.sfx.toque();
}

// Compu: puntúa las líneas posibles de 5 (sin bolitas del otro).
function valorGiro(t, q, o) {
    let v = 0;
    for (let f = 0; f < 6; f++) for (let c = 0; c < 6; c++) for (const [df, dc] of DIRS_GIRO) {
        const ef = f + df * 4, ec = c + dc * 4;
        if (ef < 0 || ef > 5 || ec < 0 || ec > 5) continue;
        let mias = 0, suyas = 0;
        for (let k = 0; k < 5; k++) { const x = t[(f + df * k) * 6 + c + dc * k]; if (x === q) mias++; else if (x === o) suyas++; }
        if (!suyas) v += [0, 1, 6, 40, 400, 100000][mias];
        if (!mias) v -= [0, 1, 8, 60, 900, 100000][suyas];
    }
    return v;
}
function mejorGiroGiro(t, bot, yo) {
    let mejor = [0, 1], mp = -Infinity;
    for (let q = 0; q < 4; q++) for (const s of [1, -1]) {
        const n = girarGiro(t, q, s);
        const a = cincoGiro(n, bot), b = cincoGiro(n, yo);
        const p = a && !b ? 1e9 : b ? -1e9 : valorGiro(n, bot, yo) + Math.random();
        if (p > mp) { mp = p; mejor = [q, s]; }
    }
    return mejor;
}
function mejorPonerGiro(t, bot, yo) {
    let mejor = null, mp = -Infinity;
    t.forEach((x, i) => {
        if (x) return;
        const n = [...t]; n[i] = bot;
        if (cincoGiro(n, bot)) { mp = Infinity; mejor = i; return; }
        const [q, s] = mejorGiroGiro(n, bot, yo);
        const p = valorGiro(girarGiro(n, q, s), bot, yo) + ([7, 10, 25, 28].includes(i) ? 15 : 0) + Math.random();
        if (p > mp) { mp = p; mejor = i; }
    });
    return mejor;
}
