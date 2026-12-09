// ==================== ROMPECABEZAS CARRERA ====================
// Los dos reciben el mismo rompecabezas deslizante (4x4, una imagen
// partida en 15 piezas) mezclado igual. Gana quien lo arma primero.
// El tablero de cada uno vive en su celular; a Firestore sólo va el
// avance (cuántas piezas en su lugar) y el final.
const TAM_RC = 4;
const IMAGENES_RC = [
    ['Atardecer', (id) => `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7eb3"/><stop offset=".55" stop-color="#ffb86b"/><stop offset="1" stop-color="#ffd86b"/></linearGradient></defs>
        <rect width="400" height="400" fill="url(#${id}c)"/><circle cx="200" cy="250" r="90" fill="#fff3b0" opacity=".9"/>
        <path d="M0 280 Q100 240 200 280 T400 270 V400 H0Z" fill="#6b3fa0"/><path d="M0 320 Q120 290 220 330 T400 320 V400 H0Z" fill="#3c2a6e"/>
        <path d="M200 120 C170 80 110 100 120 150 C130 195 200 220 200 220 C200 220 270 195 280 150 C290 100 230 80 200 120Z" fill="#ff3d7f" stroke="#fff" stroke-width="6"/>
        <g fill="#fff">${[[40, 50], [330, 60], [80, 140], [360, 160], [300, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`],
    ['Mar', (id) => `<defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ad7ff"/><stop offset="1" stop-color="#e8fbff"/></linearGradient></defs>
        <rect width="400" height="400" fill="url(#${id}c)"/><circle cx="320" cy="80" r="45" fill="#ffe36b"/>
        <path d="M0 230 Q50 210 100 230 T200 230 T300 230 T400 230 V400 H0Z" fill="#2a8fd6"/><path d="M0 280 Q50 260 100 280 T200 280 T300 280 T400 280 V400 H0Z" fill="#1c6fb0"/>
        <path d="M0 340 Q100 320 200 350 T400 340 V400 H0Z" fill="#f4d58d"/><path d="M90 230 L150 120 L150 230Z" fill="#fff"/><path d="M80 235 H170 L155 255 H95Z" fill="#b5653a"/>
        <text x="270" y="370" font-size="60">🐚</text><text x="40" y="380" font-size="50">⭐</text>`],
    ['Noche', (id) => `<defs><radialGradient id="${id}c" cx=".3" cy=".3" r=".9"><stop offset="0" stop-color="#3b2a7a"/><stop offset="1" stop-color="#0b0a24"/></radialGradient></defs>
        <rect width="400" height="400" fill="url(#${id}c)"/><circle cx="120" cy="110" r="60" fill="#fff6d0"/><circle cx="145" cy="95" r="55" fill="#24195a"/>
        <g fill="#fff">${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 137) % 400}" cy="${(i * 89) % 260}" r="${1 + i % 3}"/>`).join('')}</g>
        <path d="M0 300 L80 220 L150 290 L240 200 L330 280 L400 230 V400 H0Z" fill="#1a3b2e"/><text x="250" y="380" font-size="70">🏕️</text>`],
];
function svgImagenRC(n) { const id = 'rc' + n; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${IMAGENES_RC[n][1](id)}</svg>`; }
function azarRC(semilla) { let s = semilla >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function mezclaRC(semilla) {
    const r = azarRC(semilla), t = Array.from({ length: 16 }, (_, i) => i); // 15 = hueco
    let hueco = 15, previo = -1;
    for (let k = 0; k < 90; k++) {
        const f = Math.floor(hueco / 4), c = hueco % 4, vec = [];
        if (f > 0) vec.push(hueco - 4); if (f < 3) vec.push(hueco + 4); if (c > 0) vec.push(hueco - 1); if (c < 3) vec.push(hueco + 1);
        const op = vec.filter(v => v !== previo), v = op[Math.floor(r() * op.length)];
        [t[hueco], t[v]] = [t[v], t[hueco]]; previo = hueco; hueco = v;
    }
    return t;
}
const enLugarRC = (t) => t.filter((x, i) => x === i && x !== 15).length;
let _rc = null; // { partida, tablero, movs, inicio, ultimoEnvio }

const RC = JuegoTurnos.crear({
    id: 'rompecabezas',
    emojiListo: '🧩',
    sinTurno: true,
    intro: 'Los dos reciben el mismo rompecabezas mezclado igual. Tocá una pieza al lado del hueco para moverla. ¡Gana quien lo arma primero!',
    inicial: () => ({ semilla: Math.floor(Math.random() * 1e9), imagen: Math.floor(Math.random() * IMAGENES_RC.length), avance: { nico: 0, carito: 0 }, movs: { nico: 0, carito: 0 }, empezo: Date.now() }),
    tituloFin: (e) => `🧩 ¡${nombreJugador(e.ganador)} armó el rompecabezas!`,
    render(e, c) {
        if (!_rc || _rc.partida !== e.semilla) _rc = { partida: e.semilla, tablero: mezclaRC(e.semilla), movs: 0, inicio: Date.now(), ultimoEnvio: 0 };
        const t = e.fase === 'terminado' ? Array.from({ length: 16 }, (_, i) => i) : _rc.tablero;
        const img = 'data:image/svg+xml;utf8,' + encodeURIComponent(svgImagenRC(e.imagen || 0));
        const av = e.avance || {}, barra = (q) => `<div class="rc-barra"><span>${q === 'nico' ? '💙' : '💖'} ${nombreJugador(q)}</span><div class="rc-medidor"><i style="width:${Math.round((av[q] || 0) / 15 * 100)}%"></i><span>${av[q] || 0}/15</span></div></div>`;
        let h = `<div class="rc-avances">${barra('nico')}${barra('carito')}</div>`;
        h += `<div class="rc-tablero ${e.fase === 'terminado' ? 'armado' : ''}">`;
        t.forEach((p, i) => {
            if (p === 15 && e.fase !== 'terminado') { h += '<div class="rc-hueco"></div>'; return; }
            const x = (p % 4) * 100 / 3, y = Math.floor(p / 4) * 100 / 3;
            h += `<div class="rc-pieza ${p === i ? 'bien' : ''}" style="background-image:url('${img}');background-position:${x}% ${y}%" ${e.fase === 'jugando' ? `onclick="moverRC(${i})"` : ''}></div>`;
        });
        h += '</div>';
        h += `<div class="texto-tenue texto-centro" style="margin-top:8px;font-size:0.8rem;">Imagen: ${IMAGENES_RC[e.imagen || 0][0]} · Tus movimientos: <span id="rc-movs">${_rc.movs}</span></div>`;
        if (e.fase === 'jugando') h += `<details class="rc-modelo"><summary>👀 Ver la imagen armada</summary><img src="${img}" alt="Imagen armada"></details>`;
        return h;
    },
});

function moverRC(i) {
    const e = RC.estado;
    if (!e || e.fase !== 'jugando' || !_rc) return;
    const t = _rc.tablero, hueco = t.indexOf(15);
    const fi = Math.floor(i / 4), ci = i % 4, fh = Math.floor(hueco / 4), ch = hueco % 4;
    if (Math.abs(fi - fh) + Math.abs(ci - ch) !== 1) { vibrarJ(5); return; }
    [t[i], t[hueco]] = [t[hueco], t[i]];
    _rc.movs++;
    vibrarJ(6); if (window.sfx) window.sfx.toque();
    RC.redibujar();
    const n = enLugarRC(t), armado = n === 15;
    const ahora = Date.now();
    if (armado || ahora - _rc.ultimoEnvio > 1200) {
        _rc.ultimoEnvio = ahora;
        const yo = miIdentidad, movs = _rc.movs, seg = Math.round((ahora - _rc.inicio) / 1000);
        RC.accion((est) => {
            if (est.semilla !== _rc.partida) return null;
            const avance = { ...(est.avance || {}), [yo]: n }, mv = { ...(est.movs || {}), [yo]: movs };
            if (armado) return { avance, movs: mv, ganador: yo, motivo: `En ${movs} movimientos y ${seg} segundos.` };
            return { avance, movs: mv };
        });
    }
}
