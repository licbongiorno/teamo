// ==================== PALABRAS CRUZADAS ====================
// Tablero de 11x11 con casillas de premio, bolsa de fichas con letras del
// español (con Ñ) y un atril de 7 fichas para cada uno. En tu turno:
// tocás una ficha del atril y después una casilla; cuando tenés la
// palabra, "Confirmar". También podés cambiar fichas o pasar.
// No hay diccionario: la jugada se acepta sola, pero en su turno el otro
// puede tocar "Esa palabra no vale" y la jugada se deshace (las fichas
// vuelven al atril de quien la hizo y pierde los puntos).
// Fin: cuando la bolsa está vacía y alguien se queda sin fichas (el otro
// confirma que la última vale) o con 4 turnos seguidos sin poner fichas.
const PC_N = 11, PC_CENTRO = 60, PC_PLENO = 40;
// W: palabra x3 · w: palabra x2 · L: letra x3 · l: letra x2 · *: centro (palabra x2)
const PC_PREMIOS = (() => {
    const arriba = ['W..l...l..W', '.w...L...w.', '..w.l.l.w..', 'l..w...w..l', '..l.....l..', '.L...*...L.'];
    return [...arriba, ...arriba.slice(0, 5).reverse()].join('').split('');
})();
const PC_ETIQ = { W: 'P×3', w: 'P×2', L: 'L×3', l: 'L×2', '*': '★' };
const PC_VALOR = { A: 1, E: 1, O: 1, I: 1, S: 1, N: 1, R: 1, L: 1, U: 1, T: 1, D: 2, G: 2, C: 3, B: 3, M: 3, P: 3, H: 4, F: 4, V: 4, Y: 4, Q: 5, J: 8, 'Ñ': 8, X: 8, Z: 10 };
const PC_CANT = { A: 9, E: 9, O: 7, I: 5, S: 5, N: 4, R: 4, L: 3, U: 4, T: 3, D: 3, C: 3, G: 2, B: 2, M: 2, P: 2, H: 1, F: 1, V: 1, Y: 1, Q: 1, J: 1, 'Ñ': 1, X: 1, Z: 1 };

function mezclarPC(a) {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
}
const valorAtrilPC = (a) => (a || []).reduce((s, l) => s + (PC_VALOR[l] || 0), 0);

// Analiza las fichas puestas este turno (col: [{i, l}]) sobre el tablero t.
// Devuelve { error } o { puntos, palabras: [{p, pts}] }.
function analizarPC(t, col) {
    if (!col.length) return { error: 'Tocá una ficha de tu atril y después una casilla.' };
    if (col.some(p => t[p.i])) return { error: 'Esa casilla ya está ocupada.' };
    const nt = [...t];
    col.forEach(p => { nt[p.i] = p.l; });
    const idx = col.map(p => p.i).sort((a, b) => a - b);
    const fila = (i) => Math.floor(i / PC_N);
    const mismaFila = idx.every(i => fila(i) === fila(idx[0])), mismaCol = idx.every(i => i % PC_N === idx[0] % PC_N);
    if (!mismaFila && !mismaCol) return { error: 'Las fichas tienen que ir en una misma fila o columna.' };
    const palabraEn = (i, d) => {
        const ok = (a, b) => d !== 1 || fila(a) === fila(b);
        let s = i;
        while (s - d >= 0 && ok(s, s - d) && nt[s - d]) s -= d;
        const celdas = [];
        for (let k = s; k < PC_N * PC_N && ok(s, k) && nt[k]; k += d) celdas.push(k);
        return celdas;
    };
    let dir;
    if (idx.length > 1) dir = mismaFila ? 1 : PC_N;
    else dir = palabraEn(idx[0], 1).length > 1 ? 1 : PC_N;
    for (let i = idx[0]; i <= idx[idx.length - 1]; i += dir) if (!nt[i]) return { error: 'Las fichas tienen que quedar seguidas, sin huecos.' };
    const palabras = [];
    const principal = palabraEn(idx[0], dir);
    if (principal.length > 1) palabras.push(principal);
    const perp = dir === 1 ? PC_N : 1;
    idx.forEach(i => { const w = palabraEn(i, perp); if (w.length > 1) palabras.push(w); });
    if (!palabras.length) return { error: 'Armá una palabra de dos letras o más.' };
    if (t.every(x => !x)) {
        if (!idx.includes(PC_CENTRO)) return { error: 'La primera palabra tiene que pasar por la ★ del centro.' };
    } else if (!palabras.some(w => w.some(i => t[i]))) return { error: 'La palabra tiene que tocar alguna ficha que ya esté en el tablero.' };
    const nuevas = new Set(idx);
    let total = 0;
    const detalle = palabras.map(w => {
        let s = 0, m = 1;
        w.forEach(i => {
            let v = PC_VALOR[nt[i]] || 0;
            if (nuevas.has(i)) {
                const p = PC_PREMIOS[i];
                if (p === 'l') v *= 2; else if (p === 'L') v *= 3;
                else if (p === 'w' || p === '*') m *= 2; else if (p === 'W') m *= 3;
            }
            s += v;
        });
        total += s * m;
        return { p: w.map(i => nt[i]).join(''), pts: s * m };
    });
    if (idx.length === 7) total += PC_PLENO;
    return { puntos: total, palabras: detalle, pleno: idx.length === 7 };
}

// Cierre de la partida: cada uno resta lo que le quedó en el atril; quien
// se quedó sin fichas además suma lo del otro.
function finPC(puntos, atriles, motivo, cerro) {
    const p = { ...puntos };
    ['nico', 'carito'].forEach(q => { p[q] -= valorAtrilPC(atriles[q]); });
    if (cerro) p[cerro] += valorAtrilPC(atriles[JuegoTurnos.otroDe(cerro)]);
    const g = p.nico === p.carito ? 'empate' : p.nico > p.carito ? 'nico' : 'carito';
    return { puntos: p, ganador: g, motivo: `${motivo} Final: ${nombreJugador('nico')} ${p.nico} – ${nombreJugador('carito')} ${p.carito}.` };
}

// Lo que cada uno arma en su turno vive sólo en su celular hasta confirmar.
let _pc = { clave: null };
function localPC(e, yo) {
    const clave = `${e.pid}:${e.n}:${yo}`;
    if (_pc.clave !== clave) {
        const largo = ((e.atriles && e.atriles[yo]) || []).length;
        _pc = { clave, col: [], sel: null, orden: Array.from({ length: largo }, (_, k) => k), cambio: null };
    }
    return _pc;
}
const fichaPC = (l, extra = '') => `<span class="pc-ficha ${extra}">${l}<small>${PC_VALOR[l] || ''}</small></span>`;

const PC = JuegoTurnos.crear({
    id: 'palabrascruzadas',
    emojiListo: '🔤',
    intro: 'Tablero de palabras con casillas de premio. Cada uno tiene 7 fichas con letras: armá palabras cruzadas con las que ya están. Si el otro pone una palabra que no existe, tocá "Esa palabra no vale".',
    inicial: () => {
        const bolsa = mezclarPC(Object.entries(PC_CANT).flatMap(([l, n]) => new Array(n).fill(l)));
        const atriles = { nico: bolsa.splice(0, 7), carito: bolsa.splice(0, 7) };
        return { tablero: new Array(PC_N * PC_N).fill(''), bolsa, atriles, puntos: { nico: 0, carito: 0 }, pases: 0, n: 0, pid: Math.random().toString(36).slice(2, 8), ultima: null, cierre: false, log: '' };
    },
    textoTurno: (e) => e.cierre ? '🏁 ¿Vale la última palabra?' : '🎯 Tu turno: armá una palabra',
    render(e, c) {
        const yo = c.yo, atril = (e.atriles && e.atriles[yo]) || [];
        const L = localPC(e, yo);
        const activo = c.miTurno && !e.cierre;
        const puestas = new Map(activo ? L.col.map(p => [p.i, atril[p.k]]) : []);
        const ult = new Set((e.ultima && e.ultima.celdas) || []);
        const p = e.puntos || { nico: 0, carito: 0 };
        let h = `<div class="pc-marcador"><div class="pc-pts ${e.turno === 'nico' ? 'activo' : ''}">💙 ${nombreJugador('nico')}<b>${p.nico}</b></div><div class="pc-bolsa" title="Fichas en la bolsa">🎒 ${e.bolsa.length}</div><div class="pc-pts ${e.turno === 'carito' ? 'activo' : ''}">💖 ${nombreJugador('carito')}<b>${p.carito}</b></div></div>`;
        if (e.log) h += `<div class="pc-log">${e.log}</div>`;
        // Desafío: en tu turno, antes de jugar, podés anular la última palabra del otro.
        if (c.miTurno && e.ultima && e.ultima.de === c.rival) {
            const pal = e.ultima.palabras.map(w => w.p).join(', ');
            h += `<div class="pc-desafio">${e.cierre ? `${nombreJugador(c.rival)} se quedó sin fichas con <b>${pal}</b>. ¿Vale?` : `¿<b>${pal}</b> vale?`}
                <div class="pc-botones">${e.cierre ? `<button class="pc-btn ok" onclick="aceptarCierrePC()">✅ Vale, terminar</button>` : ''}<button class="pc-btn no" onclick="noValePC()">🚫 Esa palabra no vale</button></div></div>`;
        }
        h += '<div class="pc-tablero">';
        for (let i = 0; i < PC_N * PC_N; i++) {
            const fija = e.tablero[i], mia = puestas.get(i), prem = PC_PREMIOS[i];
            const toque = activo && !fija && !L.cambio ? `onclick="tocarCeldaPC(${i})"` : '';
            let dentro = '';
            if (fija) dentro = fichaPC(fija, ult.has(i) ? 'ultima' : '');
            else if (mia) dentro = fichaPC(mia, 'puesta');
            else if (prem !== '.') dentro = `<span class="pc-etiq">${PC_ETIQ[prem]}</span>`;
            h += `<div class="pc-celda ${prem !== '.' ? 'p-' + (prem === '*' ? 'c' : prem === prem.toUpperCase() ? prem + '3' : prem + '2') : ''}" ${toque}>${dentro}</div>`;
        }
        h += '</div>';
        if (activo && L.col.length && !L.cambio) {
            const a = analizarPC(e.tablero, L.col.map(q => ({ i: q.i, l: atril[q.k] })));
            h += `<div class="pc-vista ${a.error ? 'mal' : 'bien'}">${a.error ? a.error : `${a.palabras.map(w => `${w.p} <b>${w.pts}</b>`).join(' · ')}${a.pleno ? ` · ¡Pleno! +${PC_PLENO}` : ''} → <b>+${a.puntos}</b>`}</div>`;
        }
        // Atril
        h += `<div class="pc-atril ${L.cambio ? 'cambiando' : ''}">`;
        const usadas = new Set(activo ? L.col.map(q => q.k) : []);
        L.orden.forEach(k => {
            if (k >= atril.length) return;
            if (usadas.has(k)) { h += '<span class="pc-hueco"></span>'; return; }
            const cls = (L.sel === k ? 'sel' : '') + (L.cambio && L.cambio.includes(k) ? ' marcada' : '');
            h += activo ? `<button class="pc-ficha grande ${cls}" onclick="tocarAtrilPC(${k})" aria-label="Letra ${atril[k]}">${atril[k]}<small>${PC_VALOR[atril[k]]}</small></button>` : fichaPC(atril[k], 'grande');
        });
        h += '</div>';
        if (activo) {
            if (L.cambio) {
                h += `<div class="pc-ayuda">Marcá las fichas que querés devolver a la bolsa.</div><div class="pc-botones">
                    <button class="pc-btn" onclick="cambioPC(false)">✖️ Cancelar</button>
                    <button class="pc-btn ok" ${L.cambio.length ? '' : 'disabled'} onclick="cambiarPC()">🔁 Cambiar ${L.cambio.length || ''}</button></div>`;
            } else {
                const a = L.col.length ? analizarPC(e.tablero, L.col.map(q => ({ i: q.i, l: atril[q.k] }))) : null;
                h += `<div class="pc-botones">
                    <button class="pc-btn" onclick="devolverPC()" ${L.col.length ? '' : 'disabled'}>↩️ Devolver</button>
                    <button class="pc-btn" onclick="mezclarAtrilPC()">🔀 Mezclar</button>
                    <button class="pc-btn ok" onclick="confirmarPC()" ${a && !a.error ? '' : 'disabled'}>✅ Confirmar</button></div>
                    <div class="pc-botones chicos">
                    <button class="pc-btn" onclick="cambioPC(true)" ${e.bolsa.length ? '' : 'disabled'}>🔁 Cambiar fichas</button>
                    <button class="pc-btn" onclick="pasarPC()">⏭️ Pasar</button></div>`;
            }
        }
        return h;
    },
});

function tocarAtrilPC(k) {
    const e = PC.estado;
    if (!e || e.turno !== miIdentidad) return;
    const L = localPC(e, miIdentidad);
    vibrarJ(6);
    if (L.cambio) { L.cambio = L.cambio.includes(k) ? L.cambio.filter(x => x !== k) : [...L.cambio, k]; }
    else if (!L.col.some(q => q.k === k)) L.sel = L.sel === k ? null : k;
    PC.redibujar();
}
function tocarCeldaPC(i) {
    const e = PC.estado;
    if (!e || e.turno !== miIdentidad || e.cierre || e.tablero[i]) return;
    const L = localPC(e, miIdentidad);
    const ya = L.col.findIndex(q => q.i === i);
    if (ya >= 0) { L.col.splice(ya, 1); vibrarJ(6); }
    else if (L.sel !== null) {
        L.col.push({ i, k: L.sel });
        L.sel = null;
        vibrarJ(8);
        if (window.sfx) window.sfx.toque();
    } else return;
    PC.redibujar();
}
function devolverPC() { const e = PC.estado; if (!e) return; const L = localPC(e, miIdentidad); L.col = []; L.sel = null; PC.redibujar(); }
function mezclarAtrilPC() { const e = PC.estado; if (!e) return; const L = localPC(e, miIdentidad); L.orden = mezclarPC(L.orden); vibrarJ(6); PC.redibujar(); }
function cambioPC(si) { const e = PC.estado; if (!e) return; const L = localPC(e, miIdentidad); L.cambio = si ? [] : null; L.col = []; L.sel = null; PC.redibujar(); }

async function confirmarPC() {
    const e0 = PC.estado;
    if (!e0) return;
    const L = localPC(e0, miIdentidad);
    const letras = L.col.map(q => ({ i: q.i, l: e0.atriles[miIdentidad][q.k] }));
    const ks = L.col.map(q => q.k);
    const res = await PC.jugar((e) => {
        if (e.cierre || e.pid !== e0.pid || e.n !== e0.n) return null;
        const atril = e.atriles[miIdentidad];
        const a = analizarPC(e.tablero, letras);
        if (a.error) return null;
        const tablero = [...e.tablero];
        letras.forEach(p => { tablero[p.i] = p.l; });
        const resto = atril.filter((_, k) => !ks.includes(k));
        const bolsa = [...e.bolsa], robadas = bolsa.splice(0, 7 - resto.length);
        const puntos = { ...e.puntos, [miIdentidad]: (e.puntos[miIdentidad] || 0) + a.puntos };
        const pal = a.palabras.map(w => w.p).join(', ');
        const cambios = {
            tablero, bolsa, atriles: { ...e.atriles, [miIdentidad]: [...resto, ...robadas] }, puntos, pases: 0, n: e.n + 1, turno: miRival,
            ultima: { de: miIdentidad, celdas: letras.map(p => p.i), atrilAntes: atril, robadas, puntos: a.puntos, palabras: a.palabras },
            log: `${nombreJugador(miIdentidad)} armó <b>${pal}</b> (+${a.puntos}${a.pleno ? ', ¡pleno!' : ''})`,
        };
        // Sin fichas y con la bolsa vacía: el otro confirma si la última vale.
        if (!resto.length && !robadas.length) cambios.cierre = true;
        return cambios;
    });
    if (res && res.cambios) { vibrarJ(15); if (window.sfx) window.sfx.toque(); }
}

// Deshace la última jugada del otro: fichas a su atril, robadas a la bolsa.
async function noValePC() {
    const res = await PC.jugar((e) => {
        const u = e.ultima;
        if (!u || u.de !== miRival) return null;
        const tablero = [...e.tablero];
        u.celdas.forEach(i => { tablero[i] = ''; });
        const puntos = { ...e.puntos, [u.de]: (e.puntos[u.de] || 0) - u.puntos };
        return {
            tablero, puntos, bolsa: mezclarPC([...e.bolsa, ...u.robadas]), atriles: { ...e.atriles, [u.de]: u.atrilAntes },
            ultima: null, cierre: false, n: e.n + 1,
            log: `🚫 ${nombreJugador(miIdentidad)} dijo que <b>${u.palabras.map(w => w.p).join(', ')}</b> no vale: las fichas volvieron al atril de ${nombreJugador(u.de)}.`,
        };
    });
    if (res && res.cambios) { vibrarJ(20); if (window.sfx) window.sfx.toque(); }
}
async function aceptarCierrePC() {
    await PC.jugar((e) => {
        if (!e.cierre || !e.ultima) return null;
        return { ...finPC(e.puntos, e.atriles, `${nombreJugador(e.ultima.de)} se quedó sin fichas.`, e.ultima.de), cierre: false, n: e.n + 1 };
    });
}
async function pasarPC() {
    await PC.jugar((e) => {
        if (e.cierre) return null;
        const pases = (e.pases || 0) + 1;
        if (pases >= 4) return { ...finPC(e.puntos, e.atriles, 'Pasaron cuatro turnos seguidos sin poner fichas.'), pases, ultima: null, n: e.n + 1 };
        return { pases, ultima: null, n: e.n + 1, turno: miRival, log: `${nombreJugador(miIdentidad)} pasó.` };
    });
}
async function cambiarPC() {
    const e0 = PC.estado;
    if (!e0) return;
    const ks = [...(localPC(e0, miIdentidad).cambio || [])];
    if (!ks.length) return;
    await PC.jugar((e) => {
        if (e.cierre || e.n !== e0.n || e.bolsa.length < ks.length) return null;
        const atril = e.atriles[miIdentidad];
        const devueltas = ks.map(k => atril[k]), resto = atril.filter((_, k) => !ks.includes(k));
        const bolsa = [...e.bolsa], nuevas = bolsa.splice(0, ks.length);
        const pases = (e.pases || 0) + 1;
        const cambios = { bolsa: mezclarPC([...bolsa, ...devueltas]), atriles: { ...e.atriles, [miIdentidad]: [...resto, ...nuevas] }, pases, ultima: null, n: e.n + 1, turno: miRival, log: `${nombreJugador(miIdentidad)} cambió ${ks.length} ficha${ks.length > 1 ? 's' : ''}.` };
        if (pases >= 4) return { ...cambios, ...finPC(e.puntos, cambios.atriles, 'Pasaron cuatro turnos seguidos sin poner fichas.') };
        return cambios;
    });
}
