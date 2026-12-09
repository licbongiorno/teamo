// ==================== ESCOBA DE 15 ====================
function crearMazoEscoba(){
    const palos = ['espada','basto','oro','copa'];
    const numeros = [1,2,3,4,5,6,7,10,11,12];
    let mazo = [];
    palos.forEach(p => numeros.forEach(n => mazo.push(p + '_' + n)));
    for (let i = mazo.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mazo[i], mazo[j]] = [mazo[j], mazo[i]];
    }
    return mazo;
}
function numEscoba(c){ return parseInt(c.split('_')[1]); }
function paloEscoba(c){ return c.split('_')[0]; }
function valorEscoba(c){
    const n = numEscoba(c);
    if (n <= 7) return n;
    if (n === 10) return 8;
    if (n === 11) return 9;
    return 10; // Rey (12)
}
const NOMBRES_NUM_ESCOBA = {1:'As', 10:'Sota', 11:'Caballo', 12:'Rey'};
const EMOJI_PALO_ESCOBA = {espada:'🗡️', basto:'🌳', oro:'🪙', copa:'🏆'};
function nombreCartaEscoba(c){
    const n = numEscoba(c), p = paloEscoba(c);
    return `${NOMBRES_NUM_ESCOBA[n] || n}${EMOJI_PALO_ESCOBA[p]}`;
}
// Naipe con diseño real (igual estética que Chinchón) en vez del botón
// de texto plano — onClickJs va aparte porque mesa y mano usan
// funciones distintas para el toque.
function naipeEscoba(c, onClickJs, extraClase){
    const n = numEscoba(c), p = paloEscoba(c);
    return `<div class="naipe-chinchon ${extraClase || ''}" onclick="${onClickJs}">
        <span class="nc-palo">${EMOJI_PALO_ESCOBA[p]}</span>${NOMBRES_NUM_ESCOBA[n] || n}
    </div>`;
}

function refEscoba(){ return window.doc(window.db, 'juegos', 'escoba'); }

let _escobaFaseAnterior = null;
function iniciarEscoba(){
    _escobaFaseAnterior = null;
    if (window._unsubEscoba) window._unsubEscoba();
    window._unsubEscoba = window.onSnapshot(refEscoba(), (snap) => {
        const datos = snap.exists() ? snap.data() : null;
        if (datos && datos.fase === 'terminado' && _escobaFaseAnterior === 'jugando' && window.sfx) {
            const p = datos.puntajes || { nico: 0, carito: 0 };
            if (p.nico === p.carito) window.sfx.empate();
            else window.sfx[(p.nico > p.carito ? 'nico' : 'carito') === miIdentidad ? 'victoria' : 'derrota']();
            if (window.fx && ((p.nico > p.carito ? 'nico' : 'carito') === miIdentidad)) window.fx.confeti();
        }
        _escobaFaseAnterior = datos ? datos.fase : null;
        renderEscoba(datos);
    }, (err) => {
        console.error('Error de Firestore en escoba:', err);
        document.getElementById('contenido-escoba').innerHTML = `<div class="panel texto-centro texto-tenue">⚠️ No se pudo conectar (${err.code || 'error'}).</div>`;
    });
}

let _seleccionMesaEscoba = [];
let _cartaManoEscoba = null;

// Antes esto arrancaba una partida apenas UNO tocaba "Empezar", sin
// esperar al otro — igual que le pasaba a Tira y Afloja al principio
// de la sesión: alguien podía terminar jugando solo, o pisarle la
// partida en curso al otro con un "Empezar" sin querer. Ahora sigue
// el mismo patrón "los dos listos" que ya usan Ajedrez/Damas/Chinchón/
// UNO/Truco: una transacción marca la bandera propia, y recién reparte
// cuando ve las DOS marcas adentro de esa misma transacción (así nunca
// hay una ventana donde "los dos están listos" pero todavía no se
// repartió).
async function marcarListoEscoba(){
    vibrarJ(12);
    const ref = refEscoba();
    await window.runTransaction(window.db, async (tx) => {
        const snap = await tx.get(ref);
        const estado = snap.exists() ? snap.data() : null;
        if (estado?.listos?.[miIdentidad]) return;
        const listos = { ...(estado?.listos || {}), [miIdentidad]: true };
        if (listos.nico && listos.carito) {
            const mazo = crearMazoEscoba();
            const mesa = mazo.splice(0, 4);
            const manoNico = mazo.splice(0, 3);
            const manoCarito = mazo.splice(0, 3);
            tx.set(ref, {
                fase: 'jugando', mazo, mesa, manoNico, manoCarito, listos,
                bazasNico: [], bazasCarito: [], escobasNico: 0, escobasCarito: 0,
                turno: 'nico', ultimoQueLevanto: null, puntajes: null, historial: []
            });
        } else {
            tx.set(ref, { fase: 'esperando', listos }, { merge: true });
        }
    });
}

async function reiniciarEscoba(){
    vibrarJ(12);
    // En transacción: solo se reinicia si la partida sigue terminada. Con una
    // pantalla vieja en el otro celu, antes un toque pisaba la partida nueva.
    const ref = refEscoba();
    await window.runTransaction(window.db, async (tx) => {
        const snap = await tx.get(ref);
        const estado = snap.exists() ? snap.data() : null;
        if (estado && estado.fase !== 'terminado') return;
        tx.set(ref, { fase: 'esperando', listos: {} });
    });
}

// Valor de "primera"/setenta de cada carta.
function valorPrimeraEscoba(c){
    const n = numEscoba(c);
    return { 7: 21, 6: 18, 1: 16, 5: 15, 4: 14, 3: 13, 2: 12 }[n] || 10;
}
// Setenta: la mejor carta de cada palo; solo compite quien tiene los 4 palos
// y gana la suma más alta. Devuelve 'nico', 'carito' o null.
function ganadorSetentaEscoba(bNico, bCarito){
    const total = (baza) => {
        let suma = 0;
        for (const palo of ['espada', 'basto', 'oro', 'copa']) {
            const vs = baza.filter(c => paloEscoba(c) === palo).map(valorPrimeraEscoba);
            if (!vs.length) return null;
            suma += Math.max(...vs);
        }
        return suma;
    };
    const tn = total(bNico), tc = total(bCarito);
    if (tn == null && tc == null) return null;
    if (tc == null) return 'nico';
    if (tn == null) return 'carito';
    if (tn === tc) return null;
    return tn > tc ? 'nico' : 'carito';
}

function renderEscoba(estado){
    if (window.temporadas) window.temporadas.observar('escoba', estado);
    const cont = document.getElementById('contenido-escoba');
    if (window.animJuegos) window.animJuegos.historial('escoba', estado?.historial);
    if (!estado || estado.fase === 'sin_partida' || estado.fase === 'esperando') {
        const listoYo = estado?.listos?.[miIdentidad];
        const listoRival = estado?.listos?.[miRival];
        cont.innerHTML = `<div class="panel texto-centro">
            <p class="texto-tenue">Mazo español. Sumá 15 combinando una carta de tu mano con las de la mesa.</p>
            <div class="texto-tenue" style="margin-bottom:10px;">
                ${nombreJugador(miIdentidad)}: ${listoYo ? '✅ listo/a' : '⏳ esperando'}<br>
                ${nombreJugador(miRival)}: ${listoRival ? '✅ listo/a' : '⏳ esperando'}
            </div>
            <button class="btn-principal" ${listoYo ? 'disabled style="opacity:0.5;"' : ''} onclick="marcarListoEscoba()">${listoYo ? 'Esperando al otro…' : '¡Estoy listo/a! 🃏'}</button>
        </div>`;
        return;
    }

    if (estado.fase === 'terminado') {
        const p = estado.puntajes || { nico: 0, carito: 0 };
        cont.innerHTML = `<div class="panel texto-centro">
            <div style="font-size:1.2rem; margin-bottom:8px;">${p.nico === p.carito ? '🤝 ¡Empate!' : `🏆 ¡Ganó ${nombreJugador(p.nico > p.carito ? 'nico' : 'carito')}!`}</div>
            <div class="texto-tenue">Nico ${p.nico} — Carito ${p.carito}</div>
            <div class="texto-tenue" style="margin:8px 0 14px;">Escobas: Nico ${estado.escobasNico || 0} · Carito ${estado.escobasCarito || 0}</div>
            <button class="btn-principal" onclick="reiniciarEscoba()">🔁 Jugar de nuevo</button>
        </div>`;
        return;
    }

    _seleccionMesaEscoba = _seleccionMesaEscoba.filter(c => (estado.mesa || []).includes(c));
    if (_cartaManoEscoba && !(estado[`mano${miIdentidad === 'nico' ? 'Nico' : 'Carito'}`] || []).includes(_cartaManoEscoba)) _cartaManoEscoba = null;

    const miMano = estado[`mano${miIdentidad === 'nico' ? 'Nico' : 'Carito'}`] || [];
    const esMiTurno = estado.turno === miIdentidad;
    const sumaSeleccion = (_cartaManoEscoba ? valorEscoba(_cartaManoEscoba) : 0) + _seleccionMesaEscoba.reduce((t, c) => t + valorEscoba(c), 0);
    const puedeLevantar = esMiTurno && _cartaManoEscoba && _seleccionMesaEscoba.length > 0 && sumaSeleccion === 15;

    let html = `<div class="panel">
        <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:4px;">
            <span>Nico: ${(estado.bazasNico || []).length} cartas</span>
            <span>Mazo: ${(estado.mazo || []).length}</span>
            <span>Carito: ${(estado.bazasCarito || []).length} cartas</span>
        </div>
        <div class="info-turno-tablero">${esMiTurno ? '🎯 Tu turno' : `Turno de ${nombreJugador(estado.turno)}…`}</div>
        <div class="aj-mano-rival" data-aj-rival>${'<div class="naipe-chinchon dorso"></div>'.repeat((estado[`mano${miIdentidad === 'nico' ? 'Carito' : 'Nico'}`] || []).length)}</div>
    </div>`;

    html += `<div class="panel"><div class="texto-tenue" style="margin-bottom:8px;">Mesa (tocá para sumar 15):</div>
        <div class="fila-cartas-chinchon">
        ${(estado.mesa || []).map(c => naipeEscoba(c, `toggleMesaEscoba('${c}')`, _seleccionMesaEscoba.includes(c) ? 'seleccionada' : '')).join('') || '<span class="texto-tenue">vacía</span>'}
        </div></div>`;

    html += `<div class="panel"><div class="texto-tenue" style="margin-bottom:8px;">Tu mano ${sumaSeleccion ? `(suma actual: ${sumaSeleccion})` : ''}:</div>
        <div class="fila-cartas-chinchon" data-aj-mia>
        ${miMano.map(c => naipeEscoba(c, esMiTurno ? `elegirManoEscoba('${c}')` : '', `${_cartaManoEscoba === c ? 'seleccionada' : ''} ${esMiTurno ? '' : 'deshabilitada'}`)).join('')}
        </div>
        <div class="btn-fila" style="margin-top:10px;">
            <button class="btn-principal" ${puedeLevantar ? '' : 'style="opacity:0.4;" disabled'} onclick="levantarEscoba()">Levantar 🧹</button>
            ${esMiTurno ? `<button class="btn-secundario" style="width:auto;" onclick="pistaEscoba()" title="Pista">💡</button>` : ''}
            <button class="btn-secundario" ${esMiTurno && _cartaManoEscoba ? '' : 'style="opacity:0.4;" disabled'} onclick="tirarEscoba()">Tirar carta</button>
        </div>
    </div>`;

    if (estado.historial && estado.historial.length) {
        html += `<div class="panel texto-tenue" style="font-size:0.72rem; line-height:1.6;">${estado.historial.slice(-4).map(h => '• ' + h).join('<br>')}</div>`;
    }

    cont.innerHTML = html;
}

function toggleMesaEscoba(c){
    const i = _seleccionMesaEscoba.indexOf(c);
    if (i === -1) _seleccionMesaEscoba.push(c); else _seleccionMesaEscoba.splice(i, 1);
    vibrarJ(8);
    refrescarVistaEscoba();
}
function elegirManoEscoba(c){
    _cartaManoEscoba = (_cartaManoEscoba === c) ? null : c;
    vibrarJ(8);
    refrescarVistaEscoba();
}
async function refrescarVistaEscoba(){
    const snap = await new Promise(res => { const u = window.onSnapshot(refEscoba(), s => { u(); res(s); }); });
    if (snap.exists()) renderEscoba(snap.data());
}

// Pista: busca la mejor levantada posible (escoba, 7 de oro, oros,
// más cartas) y la deja preseleccionada. Si no hay ninguna, sugiere
// qué tirar.
async function pistaEscoba(){
    vibrarJ(8);
    const snap = await new Promise(res => { const u = window.onSnapshot(refEscoba(), s => { u(); res(s); }); });
    const e = snap.exists() ? snap.data() : null;
    if (!e || e.turno !== miIdentidad) return;
    const mano = e[miIdentidad === 'nico' ? 'manoNico' : 'manoCarito'] || [];
    const mesa = e.mesa || [];
    let mejor = null;
    mano.forEach(c => {
        for (let m = 1; m < (1 << mesa.length); m++) {
            const sel = mesa.filter((_, i) => m & (1 << i));
            if (valorEscoba(c) + sel.reduce((t, x) => t + valorEscoba(x), 0) !== 15) continue;
            const todas = [c, ...sel];
            const pts = (sel.length === mesa.length ? 10 : 0) + (todas.includes('oro_7') ? 5 : 0)
                + todas.filter(x => paloEscoba(x) === 'oro').length + todas.length * 0.5;
            if (!mejor || pts > mejor.pts) mejor = { c, sel, pts };
        }
    });
    if (mejor) {
        _cartaManoEscoba = mejor.c; _seleccionMesaEscoba = mejor.sel;
        if (window.sfx) window.sfx.acierto();
        renderEscoba(e);
        return;
    }
    // Sin 15 posibles: la carta menos valiosa para regalarle al otro.
    const tirar = [...mano].sort((a, b) => (a === 'oro_7' ? 99 : 0) + (paloEscoba(a) === 'oro' ? 5 : 0) + valorEscoba(a) * 0.1
        - ((b === 'oro_7' ? 99 : 0) + (paloEscoba(b) === 'oro' ? 5 : 0) + valorEscoba(b) * 0.1))[0];
    _cartaManoEscoba = tirar; _seleccionMesaEscoba = [];
    renderEscoba(e);
    if (window.animJuegos) window.animJuegos.cartel('No hay 15 💭', { sub: 'Te marqué una para tirar', color: '#a8d8ff', dur: 1400, sonido: 'toque' });
}

function pushLogEscoba(estado, msg){ return [...(estado?.historial || []), msg].slice(-6); }

async function repartirSiHaceFaltaEscoba(estado){
    const manoNico = [...estado.manoNico], manoCarito = [...estado.manoCarito], mazo = [...estado.mazo];
    if (manoNico.length === 0 && manoCarito.length === 0 && mazo.length > 0) {
        manoNico.push(...mazo.splice(0, 3));
        manoCarito.push(...mazo.splice(0, 3));
    }
    return { manoNico, manoCarito, mazo };
}

async function finalizarSiCorrespondeEscoba(estado, manoNico, manoCarito, mazo, mesa, bazasNico, bazasCarito){
    if (manoNico.length === 0 && manoCarito.length === 0 && mazo.length === 0) {
        // se acabó el mazo: las cartas que queden en la mesa son para quien levantó último
        let mesaFinal = mesa;
        let bNico = bazasNico, bCarito = bazasCarito;
        if (mesaFinal.length && estado.ultimoQueLevanto) {
            if (estado.ultimoQueLevanto === 'nico') bNico = [...bazasNico, ...mesaFinal];
            else bCarito = [...bazasCarito, ...mesaFinal];
            mesaFinal = [];
        }
        const puntos = { nico: 0, carito: 0 };
        if (bNico.length !== bCarito.length) puntos[bNico.length > bCarito.length ? 'nico' : 'carito'] += 1;
        const orosNico = bNico.filter(c => paloEscoba(c) === 'oro').length;
        const orosCarito = bCarito.filter(c => paloEscoba(c) === 'oro').length;
        if (orosNico !== orosCarito) puntos[orosNico > orosCarito ? 'nico' : 'carito'] += 1;
        const setenta = ganadorSetentaEscoba(bNico, bCarito);
        if (setenta) puntos[setenta] += 1;
        if (bNico.includes('oro_7')) puntos.nico += 1;
        if (bCarito.includes('oro_7')) puntos.carito += 1;
        puntos.nico += estado.escobasNico || 0;
        puntos.carito += estado.escobasCarito || 0;
        return { terminado: true, mesa: mesaFinal, bazasNico: bNico, bazasCarito: bCarito, puntajes: puntos };
    }
    return { terminado: false, mesa, bazasNico, bazasCarito };
}

async function levantarEscoba(){
    if (!_cartaManoEscoba || !_seleccionMesaEscoba.length) return;
    const cartaMano = _cartaManoEscoba;
    const seleccionMesa = [..._seleccionMesaEscoba];
    // Transacción (ver js/jugada-segura.js): antes la lectura iba por
    // afuera y un doble toque podía jugar dos veces en el mismo turno.
    const res = await window.jugadaSegura(refEscoba(), async (data) => {
    if (!data || data.fase !== 'jugando' || data.turno !== miIdentidad) return null;
    const campoMano = miIdentidad === 'nico' ? 'manoNico' : 'manoCarito';
    const campoBaza = miIdentidad === 'nico' ? 'bazasNico' : 'bazasCarito';
    if (!data[campoMano].includes(cartaMano)) return null;
    if (!seleccionMesa.every(c => data.mesa.includes(c))) return null;
    const suma = valorEscoba(cartaMano) + seleccionMesa.reduce((t, c) => t + valorEscoba(c), 0);
    if (suma !== 15) return null;

    const mano = data[campoMano].filter(c => c !== cartaMano);
    const mesaRestante = data.mesa.filter(c => !seleccionMesa.includes(c));
    const bazas = [...data[campoBaza], cartaMano, ...seleccionMesa];
    let escobas = { escobasNico: data.escobasNico || 0, escobasCarito: data.escobasCarito || 0 };
    let mensaje = `${nombreJugador(miIdentidad)} levantó ${nombreCartaEscoba(cartaMano)} + mesa (=15).`;
    if (mesaRestante.length === 0) {
        escobas[miIdentidad === 'nico' ? 'escobasNico' : 'escobasCarito']++;
        mensaje += ' ¡Escoba! 🧹';
    }

    let manoNico = miIdentidad === 'nico' ? mano : data.manoNico;
    let manoCarito = miIdentidad === 'carito' ? mano : data.manoCarito;
    let bazasNico = miIdentidad === 'nico' ? bazas : data.bazasNico;
    let bazasCarito = miIdentidad === 'carito' ? bazas : data.bazasCarito;
    let mazo = data.mazo;

    const repartido = await repartirSiHaceFaltaEscoba({ manoNico, manoCarito, mazo });
    manoNico = repartido.manoNico; manoCarito = repartido.manoCarito; mazo = repartido.mazo;

    const fin = await finalizarSiCorrespondeEscoba({ ...data, ultimoQueLevanto: miIdentidad, escobasNico: escobas.escobasNico, escobasCarito: escobas.escobasCarito }, manoNico, manoCarito, mazo, mesaRestante, bazasNico, bazasCarito);

    return {
        manoNico, manoCarito, mazo, mesa: fin.mesa, bazasNico: fin.bazasNico, bazasCarito: fin.bazasCarito,
        ...escobas, ultimoQueLevanto: miIdentidad,
        turno: miIdentidad === 'nico' ? 'carito' : 'nico',
        historial: pushLogEscoba(data, mensaje),
        ...(fin.terminado ? { fase: 'terminado', puntajes: fin.puntajes } : {})
    };
    });
    if (!res) { refrescarVistaEscoba(); return; }
    _cartaManoEscoba = null; _seleccionMesaEscoba = [];
    vibrarJ([15, 30, 15]);
    if (window.sfx) window.sfx.acierto();
    if (res.cambios.fase === 'terminado' && typeof registrarEvento === 'function') {
        registrarEvento('gano_partida', `Terminaron una partida de Escoba de 15`);
    }
    if (res.cambios.fase === 'terminado') { if (typeof registrarVictoria === 'function') registrarVictoria('escoba', ganadorPorPuntos(res.cambios.puntajes)); }
}

async function tirarEscoba(){
    if (!_cartaManoEscoba) return;
    const cartaTirada = _cartaManoEscoba;
    // Transacción (ver js/jugada-segura.js), igual que levantarEscoba.
    const res = await window.jugadaSegura(refEscoba(), async (data) => {
    if (!data || data.fase !== 'jugando' || data.turno !== miIdentidad) return null;
    const campoMano = miIdentidad === 'nico' ? 'manoNico' : 'manoCarito';
    if (!data[campoMano].includes(cartaTirada)) return null;

    const mano = data[campoMano].filter(c => c !== cartaTirada);
    const mesa = [...data.mesa, cartaTirada];
    let manoNico = miIdentidad === 'nico' ? mano : data.manoNico;
    let manoCarito = miIdentidad === 'carito' ? mano : data.manoCarito;
    let mazo = data.mazo;

    const repartido = await repartirSiHaceFaltaEscoba({ manoNico, manoCarito, mazo });
    manoNico = repartido.manoNico; manoCarito = repartido.manoCarito; mazo = repartido.mazo;

    const fin = await finalizarSiCorrespondeEscoba(data, manoNico, manoCarito, mazo, mesa, [...data.bazasNico], [...data.bazasCarito]);

    return {
        manoNico, manoCarito, mazo, mesa: fin.mesa, bazasNico: fin.bazasNico, bazasCarito: fin.bazasCarito,
        turno: miIdentidad === 'nico' ? 'carito' : 'nico',
        historial: pushLogEscoba(data, `${nombreJugador(miIdentidad)} tiró ${nombreCartaEscoba(cartaTirada)}.`),
        ...(fin.terminado ? { fase: 'terminado', puntajes: fin.puntajes } : {})
    };
    });
    if (!res) { refrescarVistaEscoba(); return; }
    _cartaManoEscoba = null;
    vibrarJ(12);
    if (window.sfx) window.sfx.cartaFlip();
    if (res.cambios.fase === 'terminado' && typeof registrarEvento === 'function') {
        registrarEvento('gano_partida', `Terminaron una partida de Escoba de 15`);
    }
    if (res.cambios.fase === 'terminado') { if (typeof registrarVictoria === 'function') registrarVictoria('escoba', ganadorPorPuntos(res.cambios.puntajes)); }
}
