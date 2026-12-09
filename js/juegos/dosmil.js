// ==================== 2048 A DÚO ====================
// Un solo tablero de 4x4 para los dos. Por turno, cada uno desliza
// (flechas o con el dedo). Los puntos de cada jugada (la suma de las
// fichas que se unen) son de quien la hizo. Termina cuando no hay más
// movimientos o alguien arma la ficha 2048: gana quien tenga más puntos
// (la ficha 2048 gana directo).
const TAM_2048 = 4;
function moverLinea2048(fila) {
    const v = fila.filter(Boolean), out = [];
    let pts = 0, uniones = [];
    for (let i = 0; i < v.length; i++) {
        if (v[i] === v[i + 1]) { out.push(v[i] * 2); pts += v[i] * 2; uniones.push(out.length - 1); i++; }
        else out.push(v[i]);
    }
    while (out.length < TAM_2048) out.push(0);
    return { fila: out, pts, uniones };
}
// dir: 0 izq, 1 der, 2 arriba, 3 abajo
function mover2048(t, dir) {
    const n = new Array(16).fill(0), unidas = [];
    let pts = 0;
    for (let a = 0; a < 4; a++) {
        const idx = [0, 1, 2, 3].map(b => dir < 2 ? a * 4 + (dir === 0 ? b : 3 - b) : (dir === 2 ? b : 3 - b) * 4 + a);
        const r = moverLinea2048(idx.map(i => t[i]));
        r.fila.forEach((x, b) => { n[idx[b]] = x; });
        r.uniones.forEach(b => unidas.push(idx[b]));
        pts += r.pts;
    }
    return { t: n, pts, cambio: n.some((x, i) => x !== t[i]), unidas };
}
function agregarFicha2048(t) {
    const vacias = t.map((x, i) => x ? -1 : i).filter(i => i >= 0);
    if (!vacias.length) return { t, nueva: -1 };
    const i = vacias[Math.floor(Math.random() * vacias.length)], n = [...t];
    n[i] = Math.random() < 0.9 ? 2 : 4;
    return { t: n, nueva: i };
}
const puedeMover2048 = (t) => [0, 1, 2, 3].some(d => mover2048(t, d).cambio);

const DosMil = JuegoTurnos.crear({
    id: 'dosmil',
    emojiListo: '🔢',
    intro: 'Un tablero de 2048 para los dos. Por turno deslizan una vez: los puntos de las fichas que se unen en tu jugada son tuyos. Si alguien arma el 2048, gana.',
    inicial: () => { let t = new Array(16).fill(0); t = agregarFicha2048(t).t; t = agregarFicha2048(t).t; return { tablero: t, puntos: { nico: 0, carito: 0 }, nueva: -1, unidas: [], ultimoMov: null, turno: 'nico' }; },
    textoTurno: () => '🎯 Tu turno: deslizá el tablero',
    render(e, c) {
        const p = e.puntos || { nico: 0, carito: 0 };
        let h = `<div class="dm-marcador"><div class="dm-pts ${e.turno === 'nico' ? 'activo' : ''}">💙 ${nombreJugador('nico')}<b>${p.nico}</b></div><div class="dm-pts ${e.turno === 'carito' ? 'activo' : ''}">💖 ${nombreJugador('carito')}<b>${p.carito}</b></div></div>`;
        if (e.ultimoMov) h += `<div class="texto-tenue texto-centro" style="font-size:0.78rem;margin-bottom:6px;">${e.ultimoMov}</div>`;
        h += `<div class="dm-tablero" id="dm-tablero">`;
        e.tablero.forEach((x, i) => {
            h += `<div class="dm-celda">${x ? `<div class="dm-ficha v${Math.min(x, 4096)} ${i === e.nueva ? 'nueva' : ''} ${(e.unidas || []).includes(i) ? 'unida' : ''}">${x}</div>` : ''}</div>`;
        });
        h += '</div>';
        if (c.miTurno) h += `<div class="dm-flechas"><button onclick="jugar2048(2)" aria-label="Arriba">⬆️</button><div><button onclick="jugar2048(0)" aria-label="Izquierda">⬅️</button><button onclick="jugar2048(3)" aria-label="Abajo">⬇️</button><button onclick="jugar2048(1)" aria-label="Derecha">➡️</button></div></div>`;
        return h;
    },
    alDibujar(cont, e, c) {
        const tab = cont.querySelector('#dm-tablero');
        if (!tab || !c.miTurno) return;
        let x0 = null, y0 = null;
        tab.addEventListener('touchstart', (ev) => { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive: true });
        tab.addEventListener('touchmove', (ev) => { if (x0 !== null) ev.preventDefault(); }, { passive: false });
        tab.addEventListener('touchend', (ev) => {
            if (x0 === null) return;
            const dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
            x0 = null;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return;
            jugar2048(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 1) : (dy < 0 ? 2 : 3));
        });
        if (!window._dmTeclas) {
            window._dmTeclas = true;
            document.addEventListener('keydown', (ev) => {
                const d = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 }[ev.key];
                if (d === undefined || !document.getElementById('dm-tablero')) return;
                const est = DosMil.estado;
                if (est && est.fase === 'jugando' && est.turno === miIdentidad) { ev.preventDefault(); jugar2048(d); }
            });
        }
    },
    compu: {
        paso(e, bot) {
            if (e.fase !== 'jugando' || e.turno !== bot) return null;
            let mejor = -1, mp = -Infinity;
            [0, 1, 2, 3].forEach(d => {
                const r = mover2048(e.tablero, d);
                if (!r.cambio) return;
                const p = r.pts * 2 + r.t.filter(x => !x).length * 3 + (d === 3 || d === 0 ? 2 : 0) + Math.random();
                if (p > mp) { mp = p; mejor = d; }
            });
            return mejor < 0 ? null : () => jugar2048(mejor);
        }
    }
});

async function jugar2048(dir) {
    const res = await DosMil.jugar((e) => {
        const r = mover2048(e.tablero, dir);
        if (!r.cambio) return null;
        const a = agregarFicha2048(r.t);
        const puntos = { ...(e.puntos || { nico: 0, carito: 0 }) };
        puntos[miIdentidad] = (puntos[miIdentidad] || 0) + r.pts;
        const flecha = ['⬅️', '➡️', '⬆️', '⬇️'][dir];
        const cambios = { tablero: a.t, puntos, nueva: a.nueva, unidas: r.unidas, ultimoMov: `${nombreJugador(miIdentidad)} deslizó ${flecha}${r.pts ? ` y sumó ${r.pts}` : ''}` };
        if (a.t.some(x => x >= 2048)) return { ...cambios, ganador: miIdentidad, motivo: '¡Armó la ficha 2048!' };
        if (!puedeMover2048(a.t)) {
            const g = puntos.nico === puntos.carito ? 'empate' : puntos.nico > puntos.carito ? 'nico' : 'carito';
            return { ...cambios, ganador: g, motivo: `Tablero trabado. Puntos: ${nombreJugador('nico')} ${puntos.nico} – ${nombreJugador('carito')} ${puntos.carito}.` };
        }
        return { ...cambios, turno: miRival };
    });
    if (res && res.cambios) { vibrarJ(8); if (window.sfx) window.sfx.toque(); }
    else if (DosMil.estado && DosMil.estado.turno === miIdentidad) {
        const t = document.getElementById('dm-tablero');
        if (t) { t.classList.remove('sacudir'); void t.offsetWidth; t.classList.add('sacudir'); }
    }
}
