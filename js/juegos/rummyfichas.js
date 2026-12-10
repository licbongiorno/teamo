// ==================== RUMMY DE FICHAS ====================
// 106 fichas: del 1 al 13 en 4 colores (dos de cada una) + 2 comodines.
// Cada uno arranca con 14. En tu turno armás combinaciones en la mesa:
//  - escalera: mismo color, números seguidos (3 o más),
//  - grupo: mismo número, colores distintos (3 o 4).
// La primera bajada tiene que sumar 30 o más, sólo con fichas tuyas.
// Después podés reacomodar la mesa como quieras: al confirmar, todas las
// combinaciones tienen que valer y tenés que haber puesto al menos una
// ficha tuya. Si no podés (o no querés), robás una. Gana quien se queda
// sin fichas. Si el pozo se vacía y nadie puede jugar, gana quien tenga
// menos puntos en el atril.
// Fichas: número 0..103 = color*26 + copia*13 + (valor-1); 104 y 105 comodines.
// La mesa va como [{ f:[fichas] }] porque Firestore no guarda listas de listas.
const RF_COLORES = ['rojo', 'azul', 'naranja', 'negro'];
const esComodinRF = (t) => t >= 104;
const colorRF = (t) => Math.floor(t / 26);
const numRF = (t) => (t % 13) + 1;
function mezclarRF(a) {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
}
const puntosFichaRF = (t) => esComodinRF(t) ? 30 : numRF(t);

function analizarGrupoRF(g) {
    const n = g.length, comod = g.filter(esComodinRF), normales = g.filter(t => !esComodinRF(t));
    if (n < 3) return { ok: false, motivo: 'faltan fichas (mínimo 3)' };
    if (!normales.length) return { ok: true, tipo: 'grupo', valor: 0, orden: [...g] };
    const num = numRF(normales[0]);
    if (n <= 4 && normales.every(t => numRF(t) === num) && new Set(normales.map(colorRF)).size === normales.length) {
        return { ok: true, tipo: 'grupo', valor: num * n, orden: [...normales.sort((a, b) => colorRF(a) - colorRF(b)), ...comod] };
    }
    const col = colorRF(normales[0]), nums = normales.map(numRF);
    if (n <= 13 && normales.every(t => colorRF(t) === col) && new Set(nums).size === nums.length) {
        const mn = Math.min(...nums), mx = Math.max(...nums);
        const s = Math.max(1, Math.min(mn, 14 - n));
        if (s + n - 1 >= mx) {
            const libres = [...comod], orden = [];
            let valor = 0;
            for (let v = s; v < s + n; v++) {
                const t = normales.find(x => numRF(x) === v);
                orden.push(t !== undefined ? t : libres.shift());
                valor += v;
            }
            return { ok: true, tipo: 'escalera', valor, orden };
        }
    }
    return { ok: false, motivo: 'no es escalera ni grupo' };
}

const mismoConjRF = (a, b) => a.length === b.length && [...a].sort((x, y) => x - y).join() === [...b].sort((x, y) => x - y).join();

// Valida una jugada completa: devuelve null si vale o el motivo si no.
function validarRF(e, yo, mesa, mano) {
    const manoAntes = e.manos[yo];
    const antes = [...e.mesa.flatMap(g => g.f), ...manoAntes], despues = [...mesa.flat(), ...mano];
    if (!mismoConjRF(antes, despues)) return 'Las fichas no cuadran.';
    if (mano.some(t => !manoAntes.includes(t))) return 'Las fichas de la mesa no pueden volver al atril.';
    if (mano.length >= manoAntes.length) return 'Tenés que poner al menos una ficha tuya.';
    const mal = mesa.find(g => !analizarGrupoRF(g).ok);
    if (mal) return `Hay una combinación que no vale: ${analizarGrupoRF(mal).motivo}.`;
    if (!e.bajo[yo]) {
        if (!e.mesa.every(g => mesa.some(h => mismoConjRF(g.f, h)))) return 'Hasta tu primera bajada no podés tocar lo que está en la mesa.';
        const nuevos = mesa.filter(h => !e.mesa.some(g => mismoConjRF(g.f, h)));
        const suma = nuevos.reduce((s, g) => s + analizarGrupoRF(g).valor, 0);
        if (suma < 30) return `Tu primera bajada tiene que sumar 30 o más (llevás ${suma}).`;
    }
    return null;
}

function finPorPozoRF(manos) {
    const p = { nico: manos.nico.reduce((s, t) => s + puntosFichaRF(t), 0), carito: manos.carito.reduce((s, t) => s + puntosFichaRF(t), 0) };
    const g = p.nico === p.carito ? 'empate' : p.nico < p.carito ? 'nico' : 'carito';
    return { ganador: g, motivo: `Se terminó el pozo y nadie pudo jugar. Puntos en el atril: ${nombreJugador('nico')} ${p.nico} – ${nombreJugador('carito')} ${p.carito} (gana el que tiene menos).` };
}

// Ordena el atril: por color y número (modo 0) o por número y color (modo 1).
function ordenarManoRF(mano, modo) {
    const k = (t) => esComodinRF(t) ? 1e4 : modo ? numRF(t) * 10 + colorRF(t) : colorRF(t) * 100 + numRF(t);
    return [...mano].sort((a, b) => k(a) - k(b));
}

// Lo que se arma en el turno vive en el celular hasta confirmar.
let _rf = { clave: null, modo: 0 };
function localRF(e, yo) {
    const clave = `${e.pid}:${e.n}:${yo}`;
    if (_rf.clave !== clave) {
        _rf = { clave, modo: _rf.modo || 0, mesa: e.mesa.map(g => [...g.f]), mano: ordenarManoRF(e.manos[yo] || [], _rf.modo || 0), sel: null, aviso: '' };
    }
    return _rf;
}

function fichaRF(t, extra = '', click = '') {
    if (esComodinRF(t)) return `<span class="rf-ficha comodin ${extra}" ${click} aria-label="Comodín">★</span>`;
    return `<span class="rf-ficha c${colorRF(t)} ${extra}" ${click} aria-label="${numRF(t)} ${RF_COLORES[colorRF(t)]}">${numRF(t)}</span>`;
}

const RF = JuegoTurnos.crear({
    id: 'rummyfichas',
    emojiListo: '🀄',
    intro: 'Fichas del 1 al 13 en cuatro colores. Armá escaleras (mismo color, seguidas) y grupos (mismo número, colores distintos). La primera bajada tiene que sumar 30. Gana quien se queda sin fichas.',
    inicial: () => {
        const todas = [];
        for (let t = 0; t < 106; t++) todas.push(t);
        const pozo = mezclarRF(todas);
        return { mesa: [], pozo, manos: { nico: pozo.splice(0, 14), carito: pozo.splice(0, 14) }, bajo: { nico: false, carito: false }, pases: 0, n: 0, pid: Math.random().toString(36).slice(2, 8), log: '' };
    },
    textoTurno: (e) => e.bajo[miIdentidad] ? '🎯 Tu turno: jugá o robá' : '🎯 Tu turno: bajá 30 o más, o robá',
    render(e, c) {
        const yo = c.yo, L = localRF(e, yo);
        const activo = c.miTurno;
        const mesa = activo ? L.mesa : e.mesa.map(g => g.f);
        const mano = activo ? L.mano : ordenarManoRF(e.manos[yo] || [], L.modo);
        const propias = new Set(e.manos[yo] || []);
        const sel = activo ? L.sel : null, haySel = sel !== null && sel !== undefined;
        let h = `<div class="rf-info"><span>${nombreJugador(c.rival)}: <b>${(e.manos[c.rival] || []).length}</b> fichas${e.bajo[c.rival] ? '' : ' · sin bajar'}</span><span>Pozo: <b>${e.pozo.length}</b></span></div>`;
        if (e.log) h += `<div class="rf-log">${e.log}</div>`;
        h += '<div class="rf-mesa">';
        if (!mesa.length && !haySel) h += '<div class="rf-vacia">La mesa está vacía</div>';
        mesa.forEach((g, gi) => {
            const a = analizarGrupoRF(g);
            const orden = a.ok && !(haySel && g.includes(sel)) ? a.orden : g;
            h += `<div class="rf-grupo ${a.ok ? 'ok' : 'mal'} ${haySel && !g.includes(sel) ? 'destino' : ''}" ${activo ? `onclick="tocarGrupoRF(${gi})"` : ''}>`;
            orden.forEach(t => {
                const cls = (t === sel ? 'sel ' : '') + (activo && propias.has(t) ? 'nueva' : '');
                h += fichaRF(t, cls, activo ? `onclick="event.stopPropagation();tocarFichaMesaRF(${gi},${t})"` : '');
            });
            h += '</div>';
        });
        if (haySel) h += `<button class="rf-grupo rf-nuevo" onclick="nuevoGrupoRF()">➕ Nuevo grupo</button>`;
        h += '</div>';
        if (activo) {
            const puso = mano.length < (e.manos[yo] || []).length;
            const err = puso ? validarRF(e, yo, L.mesa, L.mano) : null;
            let txt = L.aviso;
            if (!txt) {
                if (!puso) txt = haySel ? 'Ahora tocá un grupo de la mesa o "Nuevo grupo".' : 'Tocá una ficha de tu atril para ponerla en la mesa.';
                else txt = err || '✅ ¡Todo vale! Podés confirmar.';
            }
            h += `<div class="rf-ayuda ${puso && !L.aviso ? (err ? 'mal' : 'bien') : ''}">${txt}</div>`;
        }
        const volver = haySel && propias.has(sel) && !L.mano.includes(sel);
        h += `<div class="rf-atril ${volver ? 'destino' : ''}" ${volver ? 'onclick="volverAtrilRF()"' : ''}>`;
        mano.forEach(t => { h += fichaRF(t, t === sel ? 'sel' : '', activo ? `onclick="event.stopPropagation();tocarManoRF(${t})"` : ''); });
        if (!mano.length) h += '<span class="texto-tenue">Sin fichas</span>';
        h += '</div>';
        if (volver) h += '<div class="rf-ayuda">Tocá el atril para devolver esa ficha.</div>';
        h += '<div class="rf-botones">';
        h += `<button class="rf-btn" onclick="ordenarRF()">🔃 Ordenar ${L.modo ? '(número)' : '(color)'}</button>`;
        if (activo) {
            const puso = L.mano.length < (e.manos[yo] || []).length;
            const cambio = puso || L.mesa.length !== e.mesa.length || L.mesa.some((g, i) => !e.mesa[i] || g.join() !== e.mesa[i].f.join());
            h += `<button class="rf-btn" onclick="deshacerRF()" ${cambio ? '' : 'disabled'}>↩️ Deshacer todo</button>`;
            h += `<button class="rf-btn" onclick="robarRF()">${e.pozo.length ? '🎴 Robar' : '⏭️ Pasar'}</button>`;
            h += `<button class="rf-btn ok" onclick="confirmarRF()" ${puso && !validarRF(e, yo, L.mesa, L.mano) ? '' : 'disabled'}>✅ Confirmar</button>`;
        }
        h += '</div>';
        return h;
    },
    compu: {
        paso(e, bot) {
            if (e.fase !== 'jugando' || e.turno !== bot) return null;
            const plan = planRF(e, bot);
            return plan ? () => confirmarRF(plan) : () => robarRF();
        }
    }
});

function avisoRF(t) { _rf.aviso = t; RF.redibujar(); setTimeout(() => { if (_rf.aviso === t) { _rf.aviso = ''; RF.redibujar(); } }, 2600); }
function enMiTurnoRF() { const e = RF.estado; return e && e.fase === 'jugando' && e.turno === miIdentidad ? e : null; }
function bloqueadaRF(e, t) { return !e.bajo[miIdentidad] && !(e.manos[miIdentidad] || []).includes(t); }

function tocarManoRF(t) {
    const e = enMiTurnoRF(); if (!e) return;
    const L = localRF(e, miIdentidad);
    // Con una ficha tuya de la mesa elegida, tocar el atril la devuelve.
    if (L.sel !== null && !L.mano.includes(L.sel) && (e.manos[miIdentidad] || []).includes(L.sel)) { volverAtrilRF(); return; }
    L.sel = L.sel === t ? null : t; L.aviso = '';
    vibrarJ(6); RF.redibujar();
}
function tocarFichaMesaRF(gi, t) {
    const e = enMiTurnoRF(); if (!e) return;
    const L = localRF(e, miIdentidad);
    if (L.sel === t) { L.sel = null; RF.redibujar(); return; }
    // Con una ficha elegida, tocar otra ficha de un grupo es tocar ese grupo.
    if (L.sel !== null && !L.mesa[gi].includes(L.sel)) { tocarGrupoRF(gi); return; }
    if (bloqueadaRF(e, t)) { avisoRF('Hasta tu primera bajada no podés mover fichas de la mesa.'); return; }
    L.sel = t; L.aviso = '';
    vibrarJ(6); RF.redibujar();
}
function sacarRF(L, t) {
    L.mano = L.mano.filter(x => x !== t);
    L.mesa.forEach((g, i) => { L.mesa[i] = g.filter(x => x !== t); });
}
function tocarGrupoRF(gi) {
    const e = enMiTurnoRF(); if (!e) return;
    const L = localRF(e, miIdentidad);
    if (L.sel === null) return;
    const destino = L.mesa[gi];
    if (destino.includes(L.sel)) { L.sel = null; RF.redibujar(); return; }
    if (!e.bajo[miIdentidad] && destino.some(t => bloqueadaRF(e, t))) { avisoRF('Hasta tu primera bajada sólo podés armar grupos nuevos con tus fichas.'); return; }
    const t = L.sel;
    sacarRF(L, t);
    L.mesa[gi].push(t);
    L.mesa = L.mesa.filter(g => g.length);
    L.sel = null;
    vibrarJ(8); if (window.sfx) window.sfx.toque();
    RF.redibujar();
}
function nuevoGrupoRF() {
    const e = enMiTurnoRF(); if (!e) return;
    const L = localRF(e, miIdentidad);
    if (L.sel === null) return;
    const t = L.sel;
    sacarRF(L, t);
    L.mesa = [...L.mesa.filter(g => g.length), [t]];
    L.sel = null;
    vibrarJ(8); RF.redibujar();
}
function volverAtrilRF() {
    const e = enMiTurnoRF(); if (!e) return;
    const L = localRF(e, miIdentidad);
    if (L.sel === null || !(e.manos[miIdentidad] || []).includes(L.sel)) return;
    const t = L.sel;
    sacarRF(L, t);
    L.mesa = L.mesa.filter(g => g.length);
    L.mano = ordenarManoRF([...L.mano, t], L.modo);
    L.sel = null;
    RF.redibujar();
}
function deshacerRF() { _rf.clave = null; vibrarJ(10); RF.redibujar(); }
function ordenarRF() {
    const e = RF.estado; if (!e) return;
    const L = localRF(e, miIdentidad);
    L.modo = L.modo ? 0 : 1;
    L.mano = ordenarManoRF(L.mano, L.modo);
    vibrarJ(6); RF.redibujar();
}

// plan: { mesa, mano } (la compu) o, si no viene, lo armado en pantalla.
async function confirmarRF(plan) {
    const e0 = RF.estado;
    if (!e0) return;
    const L = plan || localRF(e0, miIdentidad);
    const mesa = L.mesa.map(g => [...g]), mano = [...L.mano];
    const res = await RF.jugar((e) => {
        if (e.pid !== e0.pid || e.n !== e0.n || validarRF(e, miIdentidad, mesa, mano)) return null;
        const puestas = e.manos[miIdentidad].length - mano.length;
        const cambios = {
            mesa: mesa.map(g => ({ f: analizarGrupoRF(g).orden })), manos: { ...e.manos, [miIdentidad]: mano },
            bajo: { ...e.bajo, [miIdentidad]: true }, pases: 0, n: e.n + 1, turno: miRival,
            log: `${nombreJugador(miIdentidad)} ${e.bajo[miIdentidad] ? 'jugó' : 'hizo su primera bajada y jugó'} ${puestas} ficha${puestas > 1 ? 's' : ''}.`,
        };
        if (!mano.length) return { ...cambios, ganador: miIdentidad, motivo: `¡${nombreJugador(miIdentidad)} se quedó sin fichas!` };
        return cambios;
    });
    if (res && res.cambios) { vibrarJ(15); if (window.sfx) window.sfx.toque(); }
    else if (!plan) { const e = RF.estado; const err = e && validarRF(e, miIdentidad, L.mesa, L.mano); if (err) avisoRF(err); }
}
async function robarRF() {
    const res = await RF.jugar((e) => {
        const base = { n: e.n + 1, turno: miRival };
        if (!e.pozo.length) {
            const pases = (e.pases || 0) + 1;
            if (pases >= 2) return { ...base, pases, ...finPorPozoRF(e.manos) };
            return { ...base, pases, log: `${nombreJugador(miIdentidad)} pasó (no quedan fichas en el pozo).` };
        }
        const pozo = [...e.pozo], t = pozo.shift();
        return { ...base, pozo, pases: 0, manos: { ...e.manos, [miIdentidad]: [...e.manos[miIdentidad], t] }, log: `${nombreJugador(miIdentidad)} robó una ficha.` };
    });
    if (res && res.cambios) { vibrarJ(10); if (window.sfx) window.sfx.toque(); }
}

// ---------- Compu: baja lo que puede armar con su atril ----------
function combosRF(mano) {
    const res = [], comod = mano.filter(esComodinRF), normales = mano.filter(t => !esComodinRF(t));
    // Grupos: mismo número, un color de cada uno.
    for (let v = 1; v <= 13; v++) {
        const porColor = new Map();
        normales.filter(t => numRF(t) === v).forEach(t => { if (!porColor.has(colorRF(t))) porColor.set(colorRF(t), t); });
        const g = [...porColor.values()];
        if (g.length >= 3) res.push(g);
        else if (g.length === 2 && comod.length) res.push([...g, comod[0]]);
    }
    // Escaleras: tramos seguidos de un mismo color (con un comodín para tapar un hueco).
    for (let c = 0; c < 4; c++) {
        const porNum = new Map();
        normales.filter(t => colorRF(t) === c).forEach(t => { if (!porNum.has(numRF(t))) porNum.set(numRF(t), t); });
        for (let s = 1; s <= 13; s++) {
            const tramo = [];
            let usados = 0;
            for (let v = s; v <= 13; v++) {
                if (porNum.has(v)) tramo.push(porNum.get(v));
                else if (usados < comod.length && tramo.length) { tramo.push(comod[usados]); usados++; }
                else break;
                if (tramo.length >= 3 && !esComodinRF(tramo[tramo.length - 1])) res.push([...tramo]);
            }
        }
    }
    return res.filter(g => analizarGrupoRF(g).ok);
}
function planRF(e, bot) {
    let mano = [...e.manos[bot]];
    const nuevos = [];
    for (;;) {
        const cs = combosRF(mano);
        if (!cs.length) break;
        const p = (g) => g.length * 100 + analizarGrupoRF(g).valor - g.filter(esComodinRF).length * 150;
        cs.sort((a, b) => p(b) - p(a));
        nuevos.push(cs[0]);
        mano = mano.filter(t => !cs[0].includes(t));
    }
    const mesa = [...e.mesa.map(g => [...g.f]), ...nuevos];
    if (!e.bajo[bot]) {
        if (nuevos.reduce((s, g) => s + analizarGrupoRF(g).valor, 0) < 30) return null;
    } else {
        // Agrega fichas sueltas a lo que ya está en la mesa.
        let cambio = true;
        while (cambio) {
            cambio = false;
            for (const t of [...mano]) {
                const g = mesa.find(x => analizarGrupoRF([...x, t]).ok);
                if (g) { g.push(t); mano = mano.filter(x => x !== t); cambio = true; }
            }
        }
    }
    if (mano.length === e.manos[bot].length || validarRF(e, bot, mesa, mano)) return null;
    return { mesa, mano };
}
