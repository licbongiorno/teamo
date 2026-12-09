// ==================== TRUCO ARGENTINO ====================
// nombreJugador(id) ya está definida en js/usuario.js — no hace falta
// redeclararla acá (antes se pisaba silenciosamente el helper
// compartido para cualquier juego que cargara después de este).

function crearMazoTruco(){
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
function numDeCarta(id){ return parseInt(id.split('_')[1]); }
function paloDeCarta(id){ return id.split('_')[0]; }
function tieneFlorTruco(cartas){
    if (!cartas || cartas.length < 3) return false;
    const palos = cartas.map(paloDeCarta);
    return palos[0] === palos[1] && palos[1] === palos[2];
}
function valorTruco(id){
    const n = numDeCarta(id), p = paloDeCarta(id);
    if (p === 'espada' && n === 1) return 14;
    if (p === 'basto' && n === 1) return 13;
    if (p === 'espada' && n === 7) return 12;
    if (p === 'oro' && n === 7) return 11;
    if (n === 3) return 10;
    if (n === 2) return 9;
    if ((p === 'copa' || p === 'oro') && n === 1) return 8;
    if (n === 12) return 7;
    if (n === 11) return 6;
    if (n === 10) return 5;
    if ((p === 'copa' || p === 'basto') && n === 7) return 4;
    if (n === 6) return 3;
    if (n === 5) return 2;
    return 1; // el 4, la más baja
}
function valorEnvido(id){ const n = numDeCarta(id); return n <= 7 ? n : 0; }
function calcularEnvido(cartas){
    const porPalo = {};
    cartas.forEach(c => { const p = paloDeCarta(c); (porPalo[p] = porPalo[p] || []).push(c); });
    let mejor = 0;
    Object.values(porPalo).forEach(grupo => {
        if (grupo.length >= 2) {
            const vals = grupo.map(valorEnvido).sort((a,b) => b-a);
            mejor = Math.max(mejor, 20 + vals[0] + vals[1]);
        }
    });
    if (mejor === 0) mejor = Math.max(...cartas.map(valorEnvido));
    return mejor;
}
const NOMBRES_NUM_TRUCO = {1:'As', 10:'Sota', 11:'Caballo', 12:'Rey'};
const EMOJI_PALO_TRUCO = {espada:'🗡️', basto:'🌳', oro:'🪙', copa:'🏆'};
// Naipe con diseño real (misma estética que Chinchón/Escoba).
function naipeTruco(id, onClickJs, extraClase){
    if (!id) return `<div class="naipe-chinchon dorso"></div>`;
    const n = numDeCarta(id), p = paloDeCarta(id);
    return `<div class="naipe-chinchon ${extraClase || ''}" ${onClickJs ? `onclick="${onClickJs}"` : ''}>
        <span class="nc-palo">${EMOJI_PALO_TRUCO[p]}</span>${NOMBRES_NUM_TRUCO[n] || n}
    </div>`;
}
function nombreCantoTruco(tipo){
    return {envido:'Envido', envido_envido:'Envido', real_envido:'Real Envido', falta_envido:'Falta Envido',
            truco:'Truco', retruco:'Retruco', vale_cuatro:'Vale Cuatro'}[tipo] || tipo;
}
function pushLog(estado, mensaje){
    const hist = [...(estado?.historial || []), mensaje];
    return hist.slice(-6);
}
function determinarGanadorManoTruco(gr, mano){
    const cuenta = {nico:0, carito:0};
    gr.forEach(g => { if (g === 'nico') cuenta.nico++; else if (g === 'carito') cuenta.carito++; });
    if (cuenta.nico >= 2) return 'nico';
    if (cuenta.carito >= 2) return 'carito';
    if (gr[0] === 'parda' && gr[1] && gr[1] !== 'parda') return gr[1];
    if (gr[1] === 'parda' && gr[0] && gr[0] !== 'parda') return gr[0];
    if (gr[0] === 'parda' && gr[1] === 'parda' && gr[2] && gr[2] !== 'parda') return gr[2];
    if (gr[0] === 'parda' && gr[1] === 'parda' && gr[2] === 'parda') return mano;
    if (gr[2] === 'parda' && gr[0] && gr[0] !== 'parda' && gr[1] && gr[1] !== 'parda') return gr[0];
    return null;
}
function valorQueridoTruco(nivel){ return {1:2, 2:3, 3:4}[nivel] || 1; }
function opcionesEnvidoSiguientes(cadena){
    const planos = cadena.filter(c => c.tipo === 'envido').length;
    const hayReal = cadena.some(c => c.tipo === 'real_envido');
    const hayFalta = cadena.some(c => c.tipo === 'falta_envido');
    let op = [];
    if (planos < 2 && !hayReal && !hayFalta) op.push('envido');
    if (!hayReal && !hayFalta) op.push('real_envido');
    if (!hayFalta) op.push('falta_envido');
    return op;
}
function calcularPuntosEnvidoQuerido(cadena, puntosParaGanar, puntajes){
    const ultimo = cadena[cadena.length - 1];
    if (ultimo.tipo === 'falta_envido') {
        const lider = Math.max(puntajes.nico, puntajes.carito);
        return Math.max(1, puntosParaGanar - lider);
    }
    return cadena.reduce((tot, c) => tot + (c.tipo === 'real_envido' ? 3 : 2), 0);
}
// No querido: si es un solo canto vale 1; si no, lo que valía lo que ya
// estaba querido (todo menos el último canto). Ej.: Envido + Envido no
// querido = 2, Envido + Envido + Real = 4. Antes se contaba 1 por canto.
function calcularPuntosEnvidoNoQuerido(cadena){
    if (cadena.length <= 1) return 1;
    return cadena.slice(0, -1).reduce((tot, c) => tot + (c.tipo === 'real_envido' ? 3 : 2), 0);
}
function yaJugueEnPrimeraTruco(estado, jugador){
    return (estado.cartasJugadas || []).some(c => c.jugador === jugador && c.ronda === 1);
}
// "El envido está primero": si te cantan Truco en la primera ronda y
// todavía no tiraste carta ni se jugó el envido, podés contestar con
// envido; el truco queda en espera hasta que se resuelva.
function puedeEnvidoPrimeroTruco(estado, jugador){
    const canto = estado.cantoPendiente;
    return !!canto && canto.familia === 'truco' && canto.nivel === 1 && canto.de !== jugador
        && estado.rondaActual === 1 && !estado.envidoResuelto && (estado.envidoCadena || []).length === 0
        && !yaJugueEnPrimeraTruco(estado, jugador);
}
function puedeFlorTruco(estado, jugador){
    return !!estado.conFlor && estado.rondaActual === 1 && !(estado.florCantada || {})[jugador]
        && !yaJugueEnPrimeraTruco(estado, jugador) && tieneFlorTruco(estado.cartas?.[jugador] || []);
}

function refTruco(){ return window.doc(window.db, 'juegos', 'truco'); }
async function leerTrucoActual(){
    return await new Promise(res => { const u = window.onSnapshot(refTruco(), s => { u(); res(s.exists() ? s.data() : null); }); });
}

let _trucoFaseAnterior = null;
function iniciarTruco(){
    _trucoFaseAnterior = null;
    if (window._unsubTruco) window._unsubTruco();
    window._unsubTruco = window.onSnapshot(refTruco(), snap => {
        // Hay varios lugares donde una mano puede terminar la partida
        // (truco, envido, flor, irse al mazo...); en vez de agregar el
        // sonido en cada uno, se detecta acá la transición a 'terminado',
        // una sola vez, para cualquier camino.
        const datos = snap.exists() ? snap.data() : null;
        if (datos && datos.fase === 'terminado' && _trucoFaseAnterior && _trucoFaseAnterior !== 'terminado' && window.sfx) {
            window.sfx[datos.ganadorPartida === miIdentidad ? 'victoria' : 'derrota']();
            if (window.fx && (datos.ganadorPartida === miIdentidad)) window.fx.confeti();
        }
        _trucoFaseAnterior = datos ? datos.fase : null;
        renderTruco(datos);
    }, (err) => {
        console.error('Error de Firestore en truco:', err);
        const cont = document.getElementById('contenido-truco');
        if (cont) cont.innerHTML = `<div class="panel texto-centro texto-tenue">⚠️ No se pudo conectar (${err.code || 'error'}). Si el error dice "permission-denied", hay que sumar la colección "juegos" a las Reglas de Firestore.</div>`;
    });
}

let _iniciandoTruco = false;
async function iniciarPartidaTrucoSiCorresponde(estado){
    if (estado.fase !== 'esperando' || _iniciandoTruco) return;
    _iniciandoTruco = true;
    try {
        const manoElegida = Math.random() < 0.5 ? 'nico' : 'carito';
        await repartirNuevaManoTruco(estado, manoElegida, { nico:0, carito:0 }, 'esperando');
    } finally {
        setTimeout(() => { _iniciandoTruco = false; }, 2000);
    }
}

// faseEsperada: sólo se reparte si el documento sigue en esa fase al
// momento de escribir (transacción). Antes, al quedar los dos listos,
// las DOS pantallas repartían a la vez con mazos distintos y la última
// escritura pisaba a la primera: a uno le cambiaban las cartas de golpe.
// Lo mismo si los dos tocaban "Repartir siguiente mano" juntos.
async function repartirNuevaManoTruco(estadoPrevio, manoElegida, puntajesIniciales, faseEsperada){
    const mazo = crearMazoTruco();
    const cartasNico = mazo.slice(0,3), cartasCarito = mazo.slice(3,6);
    const ref = refTruco();
    await window.runTransaction(window.db, async (tx) => {
    const snap = await tx.get(ref);
    const actual = snap.exists() ? snap.data() : null;
    if (!actual || actual.fase !== faseEsperada) return;
    if (faseEsperada === 'esperando' && !(actual.listos?.nico && actual.listos?.carito)) return;
    tx.set(ref, {
        fase: 'jugando',
        puntosParaGanar: estadoPrevio.puntosParaGanar || 30,
        puntajes: puntajesIniciales || estadoPrevio.puntajes || {nico:0, carito:0},
        mano: manoElegida,
        cartas: { nico: cartasNico, carito: cartasCarito },
        cartasJugadas: [],
        rondaActual: 1,
        ganadoresRonda: [null,null,null],
        jugadorEnTurno: manoElegida,
        cantoPendiente: null,
        envidoCadena: [],
        envidoResuelto: false,
        envidoGanador: null,
        trucoNivel: 0,
        trucoQueridoNivel: 0,
        trucoUltimoCantadoPor: null,
        trucoSuspendido: null,
        florCantada: {},
        historial: pushLog(estadoPrevio, `Nueva mano. Reparte ${nombreJugador(manoElegida)}.`),
        manoGanadorTexto: null,
        ganadorPartida: null
    }, { merge: false });
    });
}

async function elegirMetaTruco(meta){
    const estado = await leerTrucoActual();
    if (estado?.listos?.[miIdentidad]) return;
    await window.setDoc(refTruco(), { fase:'esperando', puntosParaGanar: meta,
        listos: estado?.listos || {}, puntajes: estado?.puntajes || {nico:0,carito:0} }, { merge:true });
}
async function elegirConFlorTruco(valor){
    const estado = await leerTrucoActual();
    if (estado?.listos?.[miIdentidad]) return;
    await window.setDoc(refTruco(), { fase:'esperando', conFlor: valor,
        listos: estado?.listos || {}, puntajes: estado?.puntajes || {nico:0,carito:0} }, { merge:true });
}
async function marcarListoTruco(){
    vibrarJ(12);
    // Transacción (en vez de leer con onSnapshot y despues escribir con
    // merge suelto): si los dos tocan "listo" casi al mismo tiempo, una
    // lectura suelta puede no ver todavía la marca del otro y la
    // escritura de uno pisa la del otro, dejando la partida esperando
    // para siempre.
    await window.runTransaction(window.db, async (tx) => {
        const snap = await tx.get(refTruco());
        const estado = snap.exists() ? snap.data() : null;
        if (estado?.fase === 'esperando' && estado?.listos?.[miIdentidad]) return;
        tx.set(refTruco(), {
            fase: 'esperando',
            listos: { ...(estado?.listos||{}), [miIdentidad]: true },
            puntosParaGanar: estado?.puntosParaGanar || 30,
            puntajes: estado?.puntajes || {nico:0, carito:0}
        }, { merge: true });
    });
}

async function jugarCartaTruco(cartaId){
    vibrarJ(12);
    if (window.sfx) window.sfx.cartaFlip();
    const estado = await leerTrucoActual();
    if (!estado || estado.fase !== 'jugando' || estado.cantoPendiente || estado.jugadorEnTurno !== miIdentidad) return;
    const jugadas = estado.cartasJugadas.filter(c => c.jugador === miIdentidad);
    if (jugadas.some(c => c.carta === cartaId)) return;
    if (!estado.cartas[miIdentidad].includes(cartaId)) return;

    const nuevasJugadas = [...estado.cartasJugadas, { jugador: miIdentidad, carta: cartaId, ronda: estado.rondaActual }];
    const jugadasRonda = nuevasJugadas.filter(c => c.ronda === estado.rondaActual);
    let updates = { cartasJugadas: nuevasJugadas };

    if (estado.rondaActual === 1 && jugadasRonda.length === 2 && !estado.envidoResuelto && estado.envidoCadena.length === 0) {
        updates.envidoResuelto = true; // se pasó el momento de cantar envido
    }

    if (jugadasRonda.length < 2) {
        updates.jugadorEnTurno = miRival;
        await window.updateDoc(refTruco(), updates);
        if (updates.fase === 'terminado' && typeof registrarEvento === 'function') {
            registrarEvento('gano_truco', `${nombreJugador(updates.ganadorPartida)} ganó la partida de Truco`); if (typeof registrarVictoria === 'function') registrarVictoria('truco', updates.ganadorPartida);
        }
        return;
    }

    const [j1, j2] = jugadasRonda;
    const v1 = valorTruco(j1.carta), v2 = valorTruco(j2.carta);
    let ganadorRonda = v1 > v2 ? j1.jugador : (v2 > v1 ? j2.jugador : 'parda');
    const nuevosGanadores = [...estado.ganadoresRonda];
    nuevosGanadores[estado.rondaActual - 1] = ganadorRonda;
    updates.ganadoresRonda = nuevosGanadores;

    const ganadorMano = determinarGanadorManoTruco(nuevosGanadores, estado.mano);
    if (ganadorMano || estado.rondaActual === 3) {
        await finalizarManoTruco(estado, updates, ganadorMano || estado.mano);
    } else {
        updates.rondaActual = estado.rondaActual + 1;
        const siguienteLider = ganadorRonda === 'parda' ? estado.mano : ganadorRonda;
        updates.jugadorEnTurno = siguienteLider;
        await window.updateDoc(refTruco(), updates);
        if (updates.fase === 'terminado' && typeof registrarEvento === 'function') {
            registrarEvento('gano_truco', `${nombreJugador(updates.ganadorPartida)} ganó la partida de Truco`); if (typeof registrarVictoria === 'function') registrarVictoria('truco', updates.ganadorPartida);
        }
    }
}

async function finalizarManoTruco(estado, updatesParciales, ganadorHand){
    const puntos = estado.trucoQueridoNivel > 0 ? valorQueridoTruco(estado.trucoQueridoNivel) : 1;
    const nuevosPuntajes = { ...estado.puntajes };
    nuevosPuntajes[ganadorHand] = (nuevosPuntajes[ganadorHand] || 0) + puntos;
    const updates = {
        ...updatesParciales,
        puntajes: nuevosPuntajes,
        historial: pushLog(estado, `${nombreJugador(ganadorHand)} ganó la mano (+${puntos}).`)
    };
    if (nuevosPuntajes[ganadorHand] >= estado.puntosParaGanar) {
        updates.fase = 'terminado';
        updates.ganadorPartida = ganadorHand;
    } else {
        updates.fase = 'mano_terminada';
        updates.manoGanadorTexto = `${nombreJugador(ganadorHand)} ganó la mano`;
    }
    await window.updateDoc(refTruco(), updates);
    if (updates.fase === 'terminado' && typeof registrarEvento === 'function') {
        registrarEvento('gano_truco', `${nombreJugador(updates.ganadorPartida)} ganó la partida de Truco`); if (typeof registrarVictoria === 'function') registrarVictoria('truco', updates.ganadorPartida);
    }
}

async function siguienteManoTruco(){
    const estado = await leerTrucoActual();
    if (!estado || estado.fase !== 'mano_terminada') return;
    const siguienteMano = estado.mano === 'nico' ? 'carito' : 'nico';
    await repartirNuevaManoTruco(estado, siguienteMano, estado.puntajes, 'mano_terminada');
}

// Version simplificada de la flor: cantarla suma 3 puntos directo
// (sin resolver "querida"/"no querida" ni contraflor, para no meter
// toda la complejidad de las reglas reales en un motor que ya
// funciona bien). Sólo se puede cantar una vez por mano, por jugador.
async function cantarFlorTruco(){
    vibrarJ([15, 30, 15]);
    if (window.sfx) window.sfx.click();
    const estado = await leerTrucoActual();
    if (!estado || estado.fase !== 'jugando' || !puedeFlorTruco(estado, miIdentidad)) return;
    const canto = estado.cantoPendiente;
    // Mientras espero la respuesta a algo que canté yo, no.
    if (canto && canto.de === miIdentidad) return;
    const florCantada = { ...(estado.florCantada || {}), [miIdentidad]: true };
    const nuevosPuntajes = { ...estado.puntajes };
    nuevosPuntajes[miIdentidad] = (nuevosPuntajes[miIdentidad] || 0) + 3;
    const updates = {
        florCantada, puntajes: nuevosPuntajes,
        // La flor mata al envido: ya no se puede cantar en esta mano.
        envidoResuelto: true,
        historial: pushLog(estado, `🌺 ${nombreJugador(miIdentidad)} cantó flor (+3).`)
    };
    if (canto && canto.familia === 'envido') {
        // Me cantaron envido y contesto con flor: el envido se anula y,
        // si había un truco en espera, vuelve a quedar pendiente.
        updates.cantoPendiente = estado.trucoSuspendido || null;
        updates.trucoSuspendido = null;
        updates.envidoCadena = [];
    }
    if (nuevosPuntajes[miIdentidad] >= estado.puntosParaGanar) {
        updates.fase = 'terminado';
        updates.ganadorPartida = miIdentidad;
    }
    await window.updateDoc(refTruco(), updates);
    if (updates.fase === 'terminado' && typeof registrarEvento === 'function') {
        registrarEvento('gano_truco', `${nombreJugador(updates.ganadorPartida)} ganó la partida de Truco`); if (typeof registrarVictoria === 'function') registrarVictoria('truco', updates.ganadorPartida);
    }
}

async function cantarEnvido(tipo){
    vibrarJ(12);
    if (window.sfx) window.sfx.click();
    const estado = await leerTrucoActual();
    if (!estado || estado.cantoPendiente || estado.jugadorEnTurno !== miIdentidad) return;
    if (estado.rondaActual !== 1 || estado.envidoResuelto || estado.trucoNivel > 0) return;
    if (estado.envidoCadena.length > 0 || yaJugueEnPrimeraTruco(estado, miIdentidad)) return;
    const nuevaCadena = [...estado.envidoCadena, { tipo, de: miIdentidad }];
    await window.updateDoc(refTruco(), {
        cantoPendiente: { familia:'envido', tipo, de: miIdentidad },
        envidoCadena: nuevaCadena,
        historial: pushLog(estado, `${nombreJugador(miIdentidad)} cantó ${nombreCantoTruco(tipo)}.`)
    });
}
async function escalarEnvido(tipo){
    vibrarJ(12);
    const estado = await leerTrucoActual();
    if (!estado || !estado.cantoPendiente || estado.cantoPendiente.familia !== 'envido' || estado.cantoPendiente.de !== miRival) return;
    if (!opcionesEnvidoSiguientes(estado.envidoCadena).includes(tipo)) return;
    const nuevaCadena = [...estado.envidoCadena, { tipo, de: miIdentidad }];
    await window.updateDoc(refTruco(), {
        cantoPendiente: { familia:'envido', tipo, de: miIdentidad },
        envidoCadena: nuevaCadena,
        historial: pushLog(estado, `${nombreJugador(miIdentidad)} subió a ${nombreCantoTruco(tipo)}.`)
    });
}
async function envidoEstaPrimeroTruco(tipo){
    vibrarJ(12);
    if (window.sfx) window.sfx.click();
    const estado = await leerTrucoActual();
    if (!estado || estado.fase !== 'jugando' || !puedeEnvidoPrimeroTruco(estado, miIdentidad)) return;
    if (!['envido', 'real_envido', 'falta_envido'].includes(tipo)) return;
    await window.updateDoc(refTruco(), {
        trucoSuspendido: estado.cantoPendiente,
        cantoPendiente: { familia:'envido', tipo, de: miIdentidad },
        envidoCadena: [{ tipo, de: miIdentidad }],
        historial: pushLog(estado, `${nombreJugador(miIdentidad)}: "¡El envido está primero!" Cantó ${nombreCantoTruco(tipo)}.`)
    });
}
async function cantarTruco(){
    vibrarJ(12);
    if (window.sfx) window.sfx.click();
    const estado = await leerTrucoActual();
    if (!estado || estado.cantoPendiente || estado.jugadorEnTurno !== miIdentidad) return;
    if (estado.trucoNivel >= 3) return;
    if (estado.trucoNivel > 0 && estado.trucoUltimoCantadoPor === miIdentidad) return;
    const siguienteNivel = estado.trucoNivel + 1;
    const tipos = ['','truco','retruco','vale_cuatro'];
    await window.updateDoc(refTruco(), {
        cantoPendiente: { familia:'truco', tipo: tipos[siguienteNivel], de: miIdentidad, nivel: siguienteNivel },
        historial: pushLog(estado, `${nombreJugador(miIdentidad)} cantó ${nombreCantoTruco(tipos[siguienteNivel])}.`)
    });
}
async function escalarTruco(){
    vibrarJ(12);
    const estado = await leerTrucoActual();
    const canto = estado?.cantoPendiente;
    if (!canto || canto.familia !== 'truco' || canto.de !== miRival || canto.nivel >= 3) return;
    const siguienteNivel = canto.nivel + 1;
    const tipos = ['','truco','retruco','vale_cuatro'];
    await window.updateDoc(refTruco(), {
        cantoPendiente: { familia:'truco', tipo: tipos[siguienteNivel], de: miIdentidad, nivel: siguienteNivel },
        historial: pushLog(estado, `${nombreJugador(miIdentidad)} subió a ${nombreCantoTruco(tipos[siguienteNivel])}.`)
    });
}

async function responderQuieroTruco(){
    vibrarJ(15);
    const estado = await leerTrucoActual();
    const canto = estado?.cantoPendiente;
    if (!canto || canto.de !== miRival) return;
    let updates = { cantoPendiente: null };
    if (canto.familia === 'envido') {
        if (estado.trucoSuspendido) { updates.cantoPendiente = estado.trucoSuspendido; updates.trucoSuspendido = null; }
        const vN = calcularEnvido(estado.cartas.nico), vC = calcularEnvido(estado.cartas.carito);
        let ganador;
        if (vN === vC) ganador = estado.mano; else ganador = vN > vC ? 'nico' : 'carito';
        const puntos = calcularPuntosEnvidoQuerido(estado.envidoCadena, estado.puntosParaGanar, estado.puntajes);
        const nuevosPuntajes = { ...estado.puntajes };
        nuevosPuntajes[ganador] += puntos;
        updates.puntajes = nuevosPuntajes;
        updates.envidoResuelto = true;
        updates.envidoGanador = ganador;
        const perdedorEnvido = ganador === 'nico' ? 'carito' : 'nico';
        const puntosGanador = ganador === 'nico' ? vN : vC;
        const puntosPerdedor = ganador === 'nico' ? vC : vN;
        updates.historial = pushLog(estado, `Envido querido: gana ${nombreJugador(ganador)} con ${puntosGanador} (+${puntos}). ${nombreJugador(perdedorEnvido)} tenía ${puntosPerdedor}.`);
        if (nuevosPuntajes[ganador] >= estado.puntosParaGanar) { updates.fase = 'terminado'; updates.ganadorPartida = ganador; }
    } else {
        updates.trucoNivel = canto.nivel;
        updates.trucoQueridoNivel = canto.nivel;
        updates.trucoUltimoCantadoPor = canto.de;
        updates.historial = pushLog(estado, `${nombreJugador(miIdentidad)} quiso el ${nombreCantoTruco(canto.tipo)}.`);
    }
    await window.updateDoc(refTruco(), updates);
    if (updates.fase === 'terminado' && typeof registrarEvento === 'function') {
        registrarEvento('gano_truco', `${nombreJugador(updates.ganadorPartida)} ganó la partida de Truco`); if (typeof registrarVictoria === 'function') registrarVictoria('truco', updates.ganadorPartida);
    }
}
async function responderNoQuieroTruco(){
    vibrarJ([10,30,10]);
    const estado = await leerTrucoActual();
    const canto = estado?.cantoPendiente;
    if (!canto || canto.de !== miRival) return;
    let updates = { cantoPendiente: null };
    if (canto.familia === 'envido') {
        if (estado.trucoSuspendido) { updates.cantoPendiente = estado.trucoSuspendido; updates.trucoSuspendido = null; }
        const puntos = calcularPuntosEnvidoNoQuerido(estado.envidoCadena);
        const nuevosPuntajes = { ...estado.puntajes };
        nuevosPuntajes[canto.de] += puntos;
        updates.puntajes = nuevosPuntajes;
        updates.envidoResuelto = true;
        updates.historial = pushLog(estado, `Envido no querido: +${puntos} para ${nombreJugador(canto.de)}.`);
        if (nuevosPuntajes[canto.de] >= estado.puntosParaGanar) { updates.fase = 'terminado'; updates.ganadorPartida = canto.de; }
        await window.updateDoc(refTruco(), updates);
        if (updates.fase === 'terminado' && typeof registrarEvento === 'function') {
            registrarEvento('gano_truco', `${nombreJugador(updates.ganadorPartida)} ganó la partida de Truco`); if (typeof registrarVictoria === 'function') registrarVictoria('truco', updates.ganadorPartida);
        }
    } else {
        const puntos = canto.nivel;
        const nuevosPuntajes = { ...estado.puntajes };
        nuevosPuntajes[canto.de] += puntos;
        updates.puntajes = nuevosPuntajes;
        updates.historial = pushLog(estado, `${nombreCantoTruco(canto.tipo)} no querido: +${puntos} para ${nombreJugador(canto.de)}.`);
        if (nuevosPuntajes[canto.de] >= estado.puntosParaGanar) {
            updates.fase = 'terminado'; updates.ganadorPartida = canto.de;
        } else {
            updates.fase = 'mano_terminada';
            updates.manoGanadorTexto = `${nombreJugador(canto.de)} ganó la mano (no querido)`;
        }
        await window.updateDoc(refTruco(), updates);
        if (updates.fase === 'terminado' && typeof registrarEvento === 'function') {
            registrarEvento('gano_truco', `${nombreJugador(updates.ganadorPartida)} ganó la partida de Truco`); if (typeof registrarVictoria === 'function') registrarVictoria('truco', updates.ganadorPartida);
        }
    }
}
async function irseAlMazoTruco(){
    vibrarJ([10,30,10]);
    const estado = await leerTrucoActual();
    if (!estado || estado.fase !== 'jugando' || estado.cantoPendiente) return;
    const puntos = estado.trucoQueridoNivel > 0 ? valorQueridoTruco(estado.trucoQueridoNivel) : 1;
    const nuevosPuntajes = { ...estado.puntajes };
    nuevosPuntajes[miRival] += puntos;
    let updates = {
        puntajes: nuevosPuntajes,
        historial: pushLog(estado, `${nombreJugador(miIdentidad)} se fue al mazo (+${puntos} para ${nombreJugador(miRival)}).`)
    };
    if (nuevosPuntajes[miRival] >= estado.puntosParaGanar) {
        updates.fase = 'terminado'; updates.ganadorPartida = miRival;
    } else {
        updates.fase = 'mano_terminada';
        updates.manoGanadorTexto = `${nombreJugador(miRival)} ganó la mano (se fue al mazo)`;
    }
    await window.updateDoc(refTruco(), updates);
    if (updates.fase === 'terminado' && typeof registrarEvento === 'function') {
        registrarEvento('gano_truco', `${nombreJugador(updates.ganadorPartida)} ganó la partida de Truco`); if (typeof registrarVictoria === 'function') registrarVictoria('truco', updates.ganadorPartida);
    }
}
async function reiniciarTruco(){
    vibrarJ(12);
    await window.setDoc(refTruco(), { fase:'esperando', listos:{}, puntajes:{nico:0,carito:0}, puntosParaGanar:30 });
}
async function ajustarPuntajeTruco(jugador, delta){
    const estado = await leerTrucoActual();
    if (!estado) return;
    const nuevosPuntajes = { ...estado.puntajes };
    nuevosPuntajes[jugador] = Math.max(0, (nuevosPuntajes[jugador]||0) + delta);
    await window.updateDoc(refTruco(), { puntajes: nuevosPuntajes });
}

// Repetición de la mano que terminó: qué se tiró en cada ronda y quién
// la ganó, más el envido si se jugó.
function resumenManoTruco(estado){
    const jugadas = estado.cartasJugadas || [];
    if (!jugadas.length && !estado.envidoGanador) return '';
    const gr = estado.ganadoresRonda || [];
    let h = '<div class="resumen-mano-truco"><div class="texto-tenue" style="font-size:0.78rem; margin-bottom:4px;">🎬 Así fue la mano</div>';
    for (let r = 1; r <= 3; r++) {
        const mia = jugadas.find(c => c.ronda === r && c.jugador === miIdentidad);
        const suya = jugadas.find(c => c.ronda === r && c.jugador === miRival);
        if (!mia && !suya) continue;
        const g = gr[r - 1];
        const quien = g === 'parda' ? '🤝 parda' : g ? (g === miIdentidad ? '✅ la ganaste' : `❌ ${nombreJugador(g)}`) : '';
        h += `<div class="resumen-ronda-truco">
            <span class="texto-tenue">R${r}</span>
            ${suya ? naipeTruco(suya.carta, '', 'resumen') : '<div class="aj-hueco-naipe"></div>'}
            <span style="font-size:0.75rem;">vs</span>
            ${mia ? naipeTruco(mia.carta, '', 'resumen') : '<div class="aj-hueco-naipe"></div>'}
            <span class="resumen-ganador-truco">${quien}</span>
        </div>`;
    }
    if (estado.envidoGanador) h += `<div class="texto-tenue" style="font-size:0.78rem; margin-top:4px;">Envido: ganó ${nombreJugador(estado.envidoGanador)}</div>`;
    return h + '</div>';
}

// Tanteador: el número y, abajo, los tantos en fosforitos como en la mesa.
function tanteadorTruco(estado){
    const p = estado.puntajes || { nico: 0, carito: 0 };
    const meta = estado.puntosParaGanar;
    const fos = (q) => window.animJuegos ? window.animJuegos.fosforos(p[q], 'truco-' + q, meta) : '';
    return `<div class="aj-tanteador">
        <div>${nombreJugador('nico')}: <b>${p.nico}</b>${fos('nico')}</div>
        <span class="texto-tenue">a ${meta}</span>
        <div>${nombreJugador('carito')}: <b>${p.carito}</b>${fos('carito')}</div>
    </div>`;
}

function renderTruco(estado){
    if (window.temporadas) window.temporadas.observar('truco', estado);
    const cont = document.getElementById('contenido-truco');
    if (window.animJuegos) window.animJuegos.historial('truco', estado?.historial);

    if (!estado || estado.fase === 'esperando') {
        const listoYo = estado?.listos?.[miIdentidad];
        const listoRival = estado?.listos?.[miRival];
        const meta = estado?.puntosParaGanar || 30;
        const conFlor = estado?.conFlor || false;
        cont.innerHTML = `
            <div class="panel texto-centro">
                <p class="texto-tenue">Truco de a dos, con envido. Gana quien llegue primero a los tantos.</p>
                <div class="btn-fila" style="margin:10px 0;">
                    <button class="btn-secundario" style="${meta===15?'border-color:var(--rosa);':''}" onclick="elegirMetaTruco(15)">A 15</button>
                    <button class="btn-secundario" style="${meta===30?'border-color:var(--rosa);':''}" onclick="elegirMetaTruco(30)">A 30</button>
                </div>
                <div class="texto-tenue" style="margin-bottom:6px;">¿Juegan con flor?</div>
                <div class="btn-fila" style="margin-bottom:10px;">
                    <button class="btn-secundario" style="${conFlor?'border-color:var(--rosa);':''}" onclick="elegirConFlorTruco(true)">🌺 Con flor</button>
                    <button class="btn-secundario" style="${!conFlor?'border-color:var(--rosa);':''}" onclick="elegirConFlorTruco(false)">Sin flor</button>
                </div>
                <div class="texto-tenue" style="margin-bottom:10px;">
                    ${nombreJugador(miIdentidad)}: ${listoYo ? '✅ listo/a' : '⏳ esperando'}<br>
                    ${nombreJugador(miRival)}: ${listoRival ? '✅ listo/a' : '⏳ esperando'}
                </div>
                <button class="btn-principal" ${listoYo ? 'disabled style="opacity:0.5;"' : ''} onclick="marcarListoTruco()">${listoYo ? 'Esperando al otro…' : '¡Estoy listo/a! 🃏'}</button>
            </div>`;
        if (listoYo && listoRival) iniciarPartidaTrucoSiCorresponde(estado);
        return;
    }

    if (estado.fase === 'terminado') {
        cont.innerHTML = `
            <div class="panel texto-centro">
                <div style="font-size:1.3rem; margin-bottom:10px;">🏆 ¡Ganó ${nombreJugador(estado.ganadorPartida)}!</div>
                <div class="texto-tenue" style="margin-bottom:14px;">Nico ${estado.puntajes.nico} — Carito ${estado.puntajes.carito}</div>
                <button class="btn-principal" onclick="reiniciarTruco()">🔁 Jugar de nuevo</button>
            </div>`;
        return;
    }

    if (estado.fase === 'mano_terminada') {
        cont.innerHTML = `
            <div class="panel texto-centro">
                <div style="font-size:1.15rem; margin-bottom:8px;">${estado.manoGanadorTexto}</div>
                ${tanteadorTruco(estado)}
                ${resumenManoTruco(estado)}
                <button class="btn-principal" style="margin-top:10px;" onclick="siguienteManoTruco()">Repartir siguiente mano ▶️</button>
            </div>`;
        return;
    }

    // fase 'jugando'
    const misCartas = estado.cartas[miIdentidad] || [];
    const misJugadas = estado.cartasJugadas.filter(c => c.jugador === miIdentidad).map(c => c.carta);
    const misDisponibles = misCartas.filter(c => !misJugadas.includes(c));
    const canto = estado.cantoPendiente;

    let filaCartasArea = '';
    for (let r = 1; r <= estado.rondaActual; r++) {
        const mia = estado.cartasJugadas.find(c => c.jugador === miIdentidad && c.ronda === r);
        const delRival = estado.cartasJugadas.find(c => c.jugador === miRival && c.ronda === r);
        filaCartasArea += `<div style="display:flex; justify-content:space-between; align-items:center; padding:6px 0; ${r<estado.rondaActual?'opacity:0.6;':''} border-bottom:${r<estado.rondaActual?'1px dashed rgba(255,255,255,0.15)':'none'};">
            ${delRival ? naipeTruco(delRival.carta) : '<div class="aj-hueco-naipe"></div>'}
            <span class="ronda-truco">ronda ${r}</span>
            ${mia ? naipeTruco(mia.carta) : '<div class="aj-hueco-naipe"></div>'}
        </div>`;
    }
    // La mano del otro, boca abajo: así se ve de dónde sale su carta.
    const jugadasRival = estado.cartasJugadas.filter(c => c.jugador === miRival).length;
    const quedanRival = Math.max(0, (estado.cartas[miRival] || []).length - jugadasRival);
    const manoRivalHtml = `<div class="aj-mano-rival" data-aj-rival>${'<div class="naipe-chinchon dorso"></div>'.repeat(quedanRival)}</div>`;
    const esMiTurnoMano = estado.jugadorEnTurno === miIdentidad && !canto;
    let manoHtml = `<div class="panel">
            <div class="texto-tenue" style="margin-bottom:8px;">Tu mano · <span class="ayuda-juego">envido: <b>${calcularEnvido(misCartas)}</b></span>${estado.conFlor && tieneFlorTruco(misCartas) ? ' · <span class="ayuda-juego ayuda-flor">🌺 ¡tenés flor!</span>' : ''}</div>
            <div class="fila-cartas-chinchon" data-aj-mia>`;
    misDisponibles.forEach(c => {
        manoHtml += naipeTruco(c, esMiTurnoMano ? `jugarCartaTruco('${c}')` : '', esMiTurnoMano ? '' : 'deshabilitada');
    });
    manoHtml += `</div></div>`;

    let html = `
        <div class="panel">
            ${tanteadorTruco(estado)}
            ${manoRivalHtml}
            <div class="aj-mesa-truco">${filaCartasArea}</div>
            <div style="text-align:center; font-size:0.72rem; opacity:0.55; margin-top:4px;">${nombreJugador(miRival)} arriba · vos abajo</div>
        </div>
    `;

    if (canto && canto.de === miRival) {
        const opciones = canto.familia === 'envido' ? opcionesEnvidoSiguientes(estado.envidoCadena) : [];
        html += `<div class="panel texto-centro">
            <div style="font-size:1.1rem; margin-bottom:10px;">${nombreJugador(miRival)} cantó: <b>${nombreCantoTruco(canto.tipo)}</b></div>
            <div class="btn-fila" style="margin-bottom:8px;">
                <button class="btn-principal" onclick="responderQuieroTruco()">Quiero</button>
                <button class="btn-secundario" onclick="responderNoQuieroTruco()">No quiero</button>
            </div>`;
        if (canto.familia === 'envido') {
            opciones.filter(o => o !== canto.tipo).forEach(op => {
                html += `<button class="btn-secundario" style="margin-top:6px;" onclick="escalarEnvido('${op}')">${nombreCantoTruco(op)}</button>`;
            });
            if (estado.trucoSuspendido) html += `<div class="texto-tenue" style="font-size:0.78rem; margin-top:6px;">El ${nombreCantoTruco(estado.trucoSuspendido.tipo)} queda en espera hasta resolver el envido.</div>`;
        } else {
            if (canto.nivel < 3) {
                html += `<button class="btn-secundario" style="margin-top:6px;" onclick="escalarTruco()">${nombreCantoTruco(['','truco','retruco','vale_cuatro'][canto.nivel+1])}</button>`;
            }
            if (puedeEnvidoPrimeroTruco(estado, miIdentidad)) {
                html += `<div class="texto-tenue" style="font-size:0.78rem; margin-top:10px;">¡El envido está primero!</div>
                    <div class="btn-fila" style="flex-wrap:wrap;">
                        <button class="btn-secundario" onclick="envidoEstaPrimeroTruco('envido')">Envido</button>
                        <button class="btn-secundario" onclick="envidoEstaPrimeroTruco('real_envido')">Real Envido</button>
                        <button class="btn-secundario" onclick="envidoEstaPrimeroTruco('falta_envido')">Falta Envido</button>
                    </div>`;
            }
        }
        if (puedeFlorTruco(estado, miIdentidad)) {
            html += `<button class="btn-secundario" style="margin-top:8px;" onclick="cantarFlorTruco()">🌺 ¡Tengo flor! Cantarla (+3)</button>`;
        }
        html += `</div>`;
        html += manoHtml;
    } else if (canto && canto.de === miIdentidad) {
        html += `<div class="panel texto-centro texto-tenue">Cantaste ${nombreCantoTruco(canto.tipo)}. Esperando la respuesta de ${nombreJugador(miRival)}…</div>`;
        html += manoHtml;
    } else {
        const esMiTurno = estado.jugadorEnTurno === miIdentidad;
        const puedeEnvido = esMiTurno && estado.rondaActual === 1 && !estado.envidoResuelto && estado.trucoNivel === 0 && estado.envidoCadena.length === 0 && !yaJugueEnPrimeraTruco(estado, miIdentidad);
        const puedeTruco = esMiTurno && estado.trucoNivel < 3 && !(estado.trucoNivel > 0 && estado.trucoUltimoCantadoPor === miIdentidad);
        html += `<div class="panel texto-centro texto-tenue">${esMiTurno ? '🎯 Tu turno' : `Turno de ${nombreJugador(miRival)}…`}</div>`;

        if (esMiTurno) {
            html += `<div class="panel"><div class="btn-fila" style="flex-wrap:wrap;">`;
            if (puedeEnvido) {
                html += `<button class="btn-secundario" onclick="cantarEnvido('envido')">Envido</button>
                         <button class="btn-secundario" onclick="cantarEnvido('real_envido')">Real Envido</button>
                         <button class="btn-secundario" onclick="cantarEnvido('falta_envido')">Falta Envido</button>`;
            }
            if (puedeTruco) {
                const nombreSiguiente = nombreCantoTruco(['','truco','retruco','vale_cuatro'][estado.trucoNivel+1]);
                html += `<button class="btn-secundario" onclick="cantarTruco()">${nombreSiguiente}</button>`;
            }
            html += `</div></div>`;
        }
        if (puedeFlorTruco(estado, miIdentidad)) {
            html += `<div class="panel texto-centro"><button class="btn-secundario" onclick="cantarFlorTruco()">🌺 ¡Tengo flor! Cantarla (+3)</button></div>`;
        }

        html += manoHtml;

        html += `<button class="btn-secundario" onclick="irseAlMazoTruco()">🏳️ Irse al mazo</button>`;
    }

    if (estado.historial && estado.historial.length) {
        html += `<div class="panel texto-tenue" style="font-size:0.72rem; line-height:1.6;">${estado.historial.slice(-4).map(h => '• ' + h).join('<br>')}</div>`;
    }

    html += `<div class="texto-centro" style="margin-top:6px;">
        <button class="btn-secundario" style="font-size:0.7rem; padding:6px 10px; width:auto;" onclick="document.getElementById('ajuste-puntaje-truco').classList.toggle('oculto')">⚙️ Corregir puntaje</button>
        <div id="ajuste-puntaje-truco" class="oculto panel" style="margin-top:8px;">
            <div style="display:flex; justify-content:space-around; font-size:0.8rem;">
                <span>Nico
                    <button class="btn-secundario" style="width:auto; padding:2px 8px;" onclick="ajustarPuntajeTruco('nico',-1)">−</button>
                    <button class="btn-secundario" style="width:auto; padding:2px 8px;" onclick="ajustarPuntajeTruco('nico',1)">+</button>
                </span>
                <span>Carito
                    <button class="btn-secundario" style="width:auto; padding:2px 8px;" onclick="ajustarPuntajeTruco('carito',-1)">−</button>
                    <button class="btn-secundario" style="width:auto; padding:2px 8px;" onclick="ajustarPuntajeTruco('carito',1)">+</button>
                </span>
            </div>
        </div>
    </div>`;

    cont.innerHTML = html;
}

// Candado contra doble toque (ver js/jugada-segura.js). Antes cada
// acción leía el estado afuera de una transacción y después escribía:
// dos toques rápidos sobre dos cartas distintas leían el mismo estado
// ("es tu turno") y se jugaban las dos cartas en el mismo turno; lo
// mismo con cantar dos veces, o querer + no querer. Con el candado,
// mientras una acción del Truco está en curso en este dispositivo,
// cualquier otro toque se ignora; cuando termina, la siguiente acción
// ya lee el estado actualizado.
['jugarCartaTruco', 'siguienteManoTruco', 'cantarFlorTruco', 'cantarEnvido', 'escalarEnvido', 'envidoEstaPrimeroTruco',
 'cantarTruco', 'escalarTruco', 'responderQuieroTruco', 'responderNoQuieroTruco', 'irseAlMazoTruco',
 'ajustarPuntajeTruco'].forEach((nombre) => {
    const original = window[nombre];
    if (typeof original !== 'function') return;
    window[nombre] = (...args) => window.conCandado('truco', () => original(...args));
});
